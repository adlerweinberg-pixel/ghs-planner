// GHSWidget.swift
// The desktop / Notification Center widget: small (now), medium (now + periods),
// large (now + periods + homework). Redraws at every block change; the countdown
// and progress bar tick live on their own.

import WidgetKit
import SwiftUI

struct Entry: TimelineEntry { let date: Date }

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> Entry { Entry(date: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (Entry) -> Void) {
        Schedule.shared.reload()
        completion(Entry(date: Date()))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> Void) {
        Schedule.shared.reload()
        let now = Date()
        let midnight = Calendar.current.startOfDay(for: now.addingTimeInterval(86_400)).addingTimeInterval(5)
        let points = Array(Set([now] + Schedule.shared.changePoints(after: now) + [midnight])).sorted()
        completion(Timeline(entries: points.map { Entry(date: $0) }, policy: .after(midnight)))
    }
}

@main
struct GHSWidgets: WidgetBundle {
    var body: some Widget { GHSScheduleWidget() }
}

struct GHSScheduleWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "GHSSchedule", provider: Provider()) { entry in
            WidgetView(entry: entry)
                .containerBackground(.background, for: .widget)
        }
        .configurationDisplayName("GHS Schedule")
        .description("What's on now, today's periods, and homework from your Planner.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}

private let S = Schedule.shared

struct WidgetView: View {
    @Environment(\.widgetFamily) var family
    let entry: Entry
    var body: some View {
        let st = S.state(at: entry.date)
        switch family {
        case .systemSmall:
            VStack(alignment: .leading, spacing: 6) {
                Header(st: st, compact: true)
                Spacer(minLength: 0)
                NowPanel(st: st, size: .small)
            }
        case .systemMedium:
            HStack(alignment: .top, spacing: 12) {
                VStack(alignment: .leading, spacing: 6) {
                    Header(st: st, compact: true)
                    Spacer(minLength: 0)
                    NowPanel(st: st, size: .small)
                }
                .frame(width: 132)
                PeriodList(st: st, full: false)
            }
        default:
            VStack(alignment: .leading, spacing: 9) {
                Header(st: st, compact: false)
                NowPanel(st: st, size: .wide)
                PeriodList(st: st, full: true)
                Spacer(minLength: 0)
                Homework(st: st)
            }
        }
    }
}

// MARK: header

struct Header: View {
    let st: DayState
    let compact: Bool
    var body: some View {
        let d = st.today
        HStack(alignment: .firstTextBaseline, spacing: 6) {
            Text(compact ? Schedule.fmt(st.todayKey, "EEE MMM d") : Schedule.fmt(st.todayKey, "EEEE, MMM d"))
                .font(.system(size: compact ? 12 : 14, weight: .bold))
                .lineLimit(1)
                .widgetAccentable()
            Spacer(minLength: 0)
            if let d, d.isSchool, !d.letter.isEmpty {
                Text("Day \(d.letter)")
                    .font(.system(size: 10.5, weight: .heavy))
                    .padding(.horizontal, 6).padding(.vertical, 2)
                    .background(Capsule().fill(.primary.opacity(0.1)))
            }
            if !compact, let d, d.quarter > 0 {
                Text("Q\(d.quarter)").font(.system(size: 11, weight: .semibold)).foregroundStyle(.secondary)
            }
        }
    }
}

// MARK: now / next

struct NowPanel: View {
    enum Size { case small, wide }
    let st: DayState
    let size: Size

    var body: some View {
        let k = st.todayKey
        switch st.nowState {
        case .inSeg(let cur, let next):
            let l = S.label(cur, full: size == .wide)
            panel(top: "NOW · UNTIL \(S.time(cur.end))", name: l.name, meta: l.meta, color: l.color,
                  until: Schedule.date(k, cur.end), from: Schedule.date(k, cur.start),
                  foot: next.map { n in "Next  \(S.label(n).name)  \(S.time(n.start))" } ?? "Last block today")
        case .before(let first):
            let l = S.label(first, full: size == .wide)
            panel(top: "SCHOOL STARTS IN", name: l.name, meta: "\(l.meta) · \(S.time(first.start))", color: l.color,
                  until: Schedule.date(k, first.start), from: nil, foot: nil)
        case .passing(let next):
            let l = S.label(next, full: size == .wide)
            panel(top: "PASSING · NEXT IN", name: l.name, meta: l.meta, color: l.color,
                  until: Schedule.date(k, next.start), from: nil, foot: nil)
        case .after:
            message(top: "SCHOOL'S OUT", title: "Done for today")
        case .off:
            message(top: "NO SCHOOL", title: offReason)
        }
    }

    private var offReason: String {
        guard let d = st.today else { return Schedule.cal.isDateInWeekend(st.now) ? "Weekend" : "Day off" }
        return d.labels.first ?? (d.type == "exam" ? "Exam day" : "No school")
    }

    /// "Tomorrow · Day H, Gov at 7:55a"
    private var nextLine: String {
        guard let n = st.showKey, let d = S.days[n] else { return "Summer break" }
        let first = d.blocks.first { !$0.classId.isEmpty }
        let when = S.relative(n, from: st.todayKey) == "Tomorrow" ? "Tomorrow" : Schedule.fmt(n, "EEE MMM d")
        return "\(when) · Day \(d.letter)" + (first.map { ", \(S.cls($0.classId)?.short ?? "") at \(S.time($0.start))" } ?? "")
    }

    @ViewBuilder
    private func panel(top: String, name: String, meta: String, color: Color, until: Date, from: Date?, foot: String?) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(top).font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary).lineLimit(1)
            HStack(spacing: 5) {
                Circle().fill(color).frame(width: 8, height: 8)
                Text(name).font(.system(size: size == .wide ? 16 : 14, weight: .bold)).lineLimit(1)
                if size == .wide {
                    Spacer(minLength: 4)
                    countdown(until).font(.system(size: 20, weight: .bold).monospacedDigit())
                }
            }
            if !meta.isEmpty { Text(meta).font(.system(size: 10.5)).foregroundStyle(.secondary).lineLimit(1) }
            if size == .small {
                countdown(until).font(.system(size: 22, weight: .bold).monospacedDigit())
            }
            if let from, from < until {
                ProgressView(timerInterval: from...until, countsDown: false, label: { EmptyView() }, currentValueLabel: { EmptyView() })
                    .tint(color)
            }
            if let foot { Text(foot).font(.system(size: 10, weight: .medium)).foregroundStyle(.secondary).lineLimit(1) }
        }
    }

    private func countdown(_ until: Date) -> some View {
        Text(timerInterval: st.now...max(until, st.now), countsDown: true)
            .multilineTextAlignment(size == .wide ? .trailing : .leading)
            .frame(maxWidth: size == .wide ? 90 : .infinity, alignment: size == .wide ? .trailing : .leading)
    }

    private func message(top: String, title: String) -> some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(top).font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary)
            Text(title).font(.system(size: 15, weight: .bold)).lineLimit(1)
            Text(nextLine).font(.system(size: 10.5)).foregroundStyle(.secondary).lineLimit(2)
        }
    }
}

// MARK: period list

struct PeriodList: View {
    let st: DayState
    let full: Bool

    var body: some View {
        if let key = st.showKey, let day = S.days[key] {
            let isToday = key == st.todayKey, m = Schedule.mins(st.now)
            VStack(alignment: .leading, spacing: full ? 2 : 1) {
                if !isToday || full {
                    HStack {
                        Text(isToday ? "SCHEDULE" : "\(S.relative(key, from: st.todayKey).uppercased()) · DAY \(day.letter)")
                        Spacer()
                        if let end = day.blocks.last?.end { Text("OUT \(S.time(end))") }
                    }
                    .font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary)
                    .padding(.bottom, 2)
                }
                ForEach(day.blocks, id: \.self) { b in
                    row(b, past: isToday && m >= b.end, current: isToday && m >= b.start && m < b.end)
                }
            }
        } else {
            Text("No more school days this year").font(.caption).foregroundStyle(.secondary)
        }
    }

    private func row(_ b: Block, past: Bool, current: Bool) -> some View {
        let c = S.cls(b.classId)
        return HStack(spacing: 6) {
            Text(S.time(b.start))
                .font(.system(size: full ? 11 : 10, weight: .semibold).monospacedDigit())
                .foregroundStyle(.secondary)
                .frame(width: full ? 44 : 38, alignment: .leading)
            Group {
                if c != nil { Circle().fill(S.color(b.classId)) } else { Circle().strokeBorder(.secondary, lineWidth: 1.2) }
            }
            .frame(width: 7, height: 7)
            VStack(alignment: .leading, spacing: 0) {
                Text(c.map { full ? $0.name : $0.short } ?? "Free")
                    .font(.system(size: full ? 12 : 11, weight: c == nil ? .medium : .semibold))
                    .foregroundStyle(c == nil ? .secondary : .primary)
                    .lineLimit(1)
                if full && b.hasLunch {
                    Text("Lunch \(S.time(b.lunchStart)) to \(S.time(b.lunchEnd))")
                        .font(.system(size: 9.5, weight: .medium)).foregroundStyle(.green)
                }
            }
            Spacer(minLength: 2)
            if let c {
                Text(full ? "Rm \(c.room) · P\(b.period)" : c.room)
                    .font(.system(size: full ? 10.5 : 10)).foregroundStyle(.secondary).lineLimit(1)
            }
        }
        .padding(.vertical, full ? 2 : 1).padding(.horizontal, 4)
        .background(RoundedRectangle(cornerRadius: 6).fill(current ? Color.primary.opacity(0.08) : .clear))
        .opacity(past ? 0.4 : 1)
    }
}

// MARK: homework

struct Homework: View {
    let st: DayState
    var body: some View {
        if !S.hasPlanner {
            Text("Turn on “Share with the widget app” in the Planner to see homework here.")
                .font(.system(size: 10)).foregroundStyle(.secondary).lineLimit(2)
        } else {
            let today = st.todayKey
            let target = st.showKey ?? today
            let overdue = S.tasks.filter { $0.due < today }
            let due = S.tasks.filter { $0.due == target }.prefix(3)
            VStack(alignment: .leading, spacing: 2) {
                HStack {
                    Text(target == today ? "DUE TODAY" : "DUE \(S.relative(target, from: today).uppercased())")
                    Spacer()
                    if !overdue.isEmpty { Text("\(overdue.count) OVERDUE").foregroundStyle(.red) }
                }
                .font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary)
                if due.isEmpty {
                    Text("Nothing due").font(.system(size: 11)).foregroundStyle(.secondary)
                }
                ForEach(Array(due), id: \.self) { t in
                    HStack(spacing: 6) {
                        Circle().fill(S.color(t.classId)).frame(width: 6, height: 6)
                        Text(t.title).font(.system(size: 11.5, weight: .medium)).lineLimit(1)
                        Spacer(minLength: 2)
                        Text(S.cls(t.classId)?.short ?? "").font(.system(size: 10)).foregroundStyle(.secondary)
                    }
                }
            }
        }
    }
}
