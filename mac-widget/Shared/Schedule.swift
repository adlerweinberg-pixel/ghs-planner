// Schedule.swift
// Loads the school year (precomputed from the GHS Planner's own data, bundled as
// schedule.json) plus homework shared by the Planner, and works out what's on now.

import Foundation
import SwiftUI

/// Shared folder between the helper app and the widget (set in project.yml from your Team ID).
let appGroup = Bundle.main.object(forInfoDictionaryKey: "GHSAppGroup") as? String ?? ""

extension Color {
    /// "#rrggbb" or "#rgb" to a Color. Falls back to gray for anything else.
    init(hex: String) {
        var s = hex.trimmingCharacters(in: .whitespaces)
        if s.hasPrefix("#") { s.removeFirst() }
        if s.count == 3 { s = s.map { "\($0)\($0)" }.joined() }
        var v: UInt64 = 0x868e96
        if s.count >= 6 { Scanner(string: String(s.prefix(6))).scanHexInt64(&v) }
        self.init(red: Double((v >> 16) & 0xff) / 255, green: Double((v >> 8) & 0xff) / 255, blue: Double(v & 0xff) / 255)
    }
}

struct ClassInfo {
    var name: String, short: String, room: String, teacher: String, hex: String
    var color: Color { Color(hex: hex) }
}

enum SegKind: String { case cls = "class", lunch, free, event }

/// One stretch of time in a school day (a class, lunch, a free block or the kick-off).
struct Seg: Hashable {
    let kind: SegKind, classId: String, period: Int, start: Int, end: Int, wave: Int, title: String
}

/// One row of the bell schedule.
struct Block: Hashable {
    let period: Int, classId: String, start: Int, end: Int, lunchStart: Int, lunchEnd: Int, wave: Int, note: String
    var hasLunch: Bool { lunchStart >= 0 }
}

struct SchoolDay {
    let key: String, type: String, letter: String, quarter: Int, labels: [String], early: Bool
    let blocks: [Block], segs: [Seg]
    var isSchool: Bool { type == "s" }
}

struct HWTask: Hashable { let title: String, classId: String, due: String, est: Int }

/// What's happening at a moment.
enum NowState {
    case off                    // no school today
    case before(Seg)            // before the first block
    case inSeg(Seg, Seg?)       // in a block (and what's next)
    case passing(Seg)           // between blocks
    case after                  // school's out
}

struct DayState {
    let now: Date
    let todayKey: String
    let today: SchoolDay?
    let nowState: NowState
    /// The day the period list shows: today until school's out, then the next school day.
    let showKey: String?
}

final class Schedule {
    static let shared = Schedule()

    private var baseClasses: [String: ClassInfo] = [:]
    private(set) var classes: [String: ClassInfo] = [:]
    private(set) var days: [String: SchoolDay] = [:]
    private(set) var lastDay = "2027-06-15"
    private(set) var tasks: [HWTask] = []
    private(set) var hasPlanner = false
    var h24 = false

    private init() { loadBundled(); reload() }

    // MARK: loading

    private func loadBundled() {
        guard let url = Bundle.main.url(forResource: "schedule", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return }
        lastDay = root["last"] as? String ?? lastDay
        for (id, v) in root["classes"] as? [String: [String: String]] ?? [:] {
            baseClasses[id] = ClassInfo(name: v["n"] ?? id, short: v["s"] ?? id, room: v["r"] ?? "", teacher: v["t"] ?? "", hex: v["c"] ?? "#868e96")
        }
        let int = { (x: Any) -> Int in (x as? NSNumber)?.intValue ?? 0 }
        let str = { (x: Any) -> String in x as? String ?? "" }
        for (key, d) in root["days"] as? [String: [String: Any]] ?? [:] {
            let blocks = (d["b"] as? [[Any]] ?? []).filter { $0.count >= 8 }.map {
                Block(period: int($0[0]), classId: str($0[1]), start: int($0[2]), end: int($0[3]),
                      lunchStart: ($0[4] as? NSNumber)?.intValue ?? -1, lunchEnd: ($0[5] as? NSNumber)?.intValue ?? -1,
                      wave: int($0[6]), note: str($0[7]))
            }
            let segs = (d["g"] as? [[Any]] ?? []).filter { $0.count >= 7 }.map {
                Seg(kind: SegKind(rawValue: str($0[0])) ?? .free, classId: str($0[1]), period: int($0[2]),
                    start: int($0[3]), end: int($0[4]), wave: int($0[5]), title: str($0[6]))
            }
            days[key] = SchoolDay(key: key, type: d["t"] as? String ?? "closed", letter: d["L"] as? String ?? "",
                                  quarter: (d["q"] as? NSNumber)?.intValue ?? 0, labels: d["lb"] as? [String] ?? [],
                                  early: ((d["er"] as? NSNumber)?.intValue ?? 0) == 1, blocks: blocks, segs: segs)
        }
    }

    /// Re-reads homework, class edits and the 12/24h choice the Planner shared.
    func reload() {
        classes = baseClasses
        tasks = []; hasPlanner = false
        guard let dir = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup),
              let data = try? Data(contentsOf: dir.appendingPathComponent("planner.json")),
              let root = try? JSONSerialization.jsonObject(with: data) as? [String: Any] else { return }
        hasPlanner = true
        tasks = (root["tasks"] as? [[String: Any]] ?? []).compactMap { t in
            guard let title = t["title"] as? String, let due = t["due"] as? String else { return nil }
            return HWTask(title: title, classId: t["classId"] as? String ?? "", due: due, est: (t["est"] as? NSNumber)?.intValue ?? 0)
        }
        for (id, o) in root["classes"] as? [String: [String: Any]] ?? [:] {
            guard var c = classes[id] else { continue }
            if let v = o["name"] as? String, !v.isEmpty { c.name = v }
            if let v = o["short"] as? String, !v.isEmpty { c.short = v }
            if let v = o["room"] as? String, !v.isEmpty { c.room = v }
            if let v = o["teacher"] as? String, !v.isEmpty { c.teacher = v }
            if let v = o["color"] as? String, v.range(of: "^#[0-9a-fA-F]{3,8}$", options: .regularExpression) != nil { c.hex = v }
            classes[id] = c
        }
        if let look = root["look"] as? [String: Any] { h24 = look["h24"] as? Bool ?? false }
    }

    // MARK: dates

    static let cal = Calendar.current
    static func key(_ d: Date) -> String {
        let c = cal.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
    static func date(_ key: String, _ minutes: Int = 0) -> Date {
        let p = key.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3 else { return Date() }
        return cal.date(from: DateComponents(year: p[0], month: p[1], day: p[2], hour: minutes / 60, minute: minutes % 60)) ?? Date()
    }
    static func mins(_ d: Date) -> Int {
        let c = cal.dateComponents([.hour, .minute], from: d)
        return (c.hour ?? 0) * 60 + (c.minute ?? 0)
    }
    static func fmt(_ key: String, _ pattern: String) -> String {
        let f = DateFormatter(); f.dateFormat = pattern
        return f.string(from: date(key))
    }

    func nextSchoolDay(after key: String) -> String? {
        var d = Schedule.date(key)
        for _ in 0..<400 {
            guard let n = Schedule.cal.date(byAdding: .day, value: 1, to: d) else { return nil }
            d = n
            let k = Schedule.key(d)
            if k > lastDay { return nil }
            if days[k]?.isSchool == true { return k }
        }
        return nil
    }

    /// "Today", "Tomorrow" or the weekday.
    func relative(_ key: String, from today: String) -> String {
        let n = Schedule.cal.dateComponents([.day], from: Schedule.date(today), to: Schedule.date(key)).day ?? 0
        return n == 0 ? "Today" : n == 1 ? "Tomorrow" : Schedule.fmt(key, "EEEE")
    }

    func time(_ m: Int) -> String {
        let h = m / 60, mm = m % 60
        if h24 { return String(format: "%d:%02d", h, mm) }
        return String(format: "%d:%02d%@", h % 12 == 0 ? 12 : h % 12, mm, h >= 12 ? "p" : "a")
    }

    func cls(_ id: String) -> ClassInfo? { id.isEmpty ? nil : classes[id] }
    func color(_ id: String) -> Color { cls(id)?.color ?? .gray }

    /// Name, detail line and color for a stretch of the day.
    func label(_ s: Seg, full: Bool = false) -> (name: String, meta: String, color: Color) {
        switch s.kind {
        case .cls:
            let c = cls(s.classId)
            return (full ? (c?.name ?? "Class") : (c?.short ?? "Class"), "Rm \(c?.room ?? "") · P\(s.period)", color(s.classId))
        case .lunch: return ("Lunch", s.wave > 0 ? "Wave \(s.wave)" : "", .green)
        case .event: return (s.title.isEmpty ? "Kick-Off" : s.title, "Before first block", .accentColor)
        case .free: return ("Free block", "P\(s.period)", .gray)
        }
    }

    /// What day it is, what's on now, and which day the list should show.
    func state(at now: Date) -> DayState {
        let k = Schedule.key(now), m = Schedule.mins(now), today = days[k]
        guard let d = today, d.isSchool, let first = d.segs.first else {
            return DayState(now: now, todayKey: k, today: today, nowState: .off, showKey: nextSchoolDay(after: k))
        }
        let lastEnd = d.segs.map(\.end).max() ?? first.end
        if m < first.start { return DayState(now: now, todayKey: k, today: d, nowState: .before(first), showKey: k) }
        if m >= lastEnd { return DayState(now: now, todayKey: k, today: d, nowState: .after, showKey: nextSchoolDay(after: k)) }
        let here = d.segs.filter { m >= $0.start && m < $0.end }
        if let cur = here.first(where: { $0.kind == .lunch }) ?? here.first {
            let next = cur.kind == .free
                ? d.segs.first(where: { $0.start >= cur.end && $0.kind != .free })
                : d.segs.first(where: { $0.start >= cur.end })
            return DayState(now: now, todayKey: k, today: d, nowState: .inSeg(cur, next), showKey: k)
        }
        let next = d.segs.first(where: { $0.start > m }) ?? first
        return DayState(now: now, todayKey: k, today: d, nowState: .passing(next), showKey: k)
    }

    /// Every moment today when the widget should redraw (block starts and ends).
    func changePoints(after now: Date) -> [Date] {
        let k = Schedule.key(now)
        guard let d = days[k] else { return [] }
        return d.segs.flatMap { [$0.start, $0.end] }.map { Schedule.date(k, $0) }.filter { $0 > now }
    }
}
