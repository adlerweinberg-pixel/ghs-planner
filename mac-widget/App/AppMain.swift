// AppMain.swift
// Tiny menu bar helper for the GHS Schedule widget. Every 30 seconds it copies the
// homework file the GHS Planner app shares (~/.ghs-planner/widget.json) into the
// widget's shared container and tells the widget to redraw when it changes.

import AppKit
import WidgetKit
import ServiceManagement

@main
final class AppDelegate: NSObject, NSApplicationDelegate {
    private static var keep: AppDelegate?
    static func main() {
        let app = NSApplication.shared
        let d = AppDelegate(); keep = d
        app.delegate = d
        app.setActivationPolicy(.accessory)
        app.run()
    }

    private var item: NSStatusItem!
    private let status = NSMenuItem(title: "Homework: checking…", action: nil, keyEquivalent: "")
    private let login = NSMenuItem(title: "Launch at Login", action: #selector(toggleLogin), keyEquivalent: "")
    private var lastData: Data?
    private var timer: Timer?

    func applicationDidFinishLaunching(_ n: Notification) {
        item = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        item.button?.image = NSImage(systemSymbolName: "calendar", accessibilityDescription: "GHS Schedule")
        let menu = NSMenu()
        menu.addItem(NSMenuItem(title: "GHS Schedule widget", action: nil, keyEquivalent: ""))
        menu.addItem(status)
        menu.addItem(.separator())
        let refresh = NSMenuItem(title: "Refresh Widget", action: #selector(refreshNow), keyEquivalent: "r")
        refresh.target = self; menu.addItem(refresh)
        login.target = self; menu.addItem(login)
        menu.addItem(.separator())
        menu.addItem(NSMenuItem(title: "Quit", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q"))
        item.menu = menu

        // Keep homework syncing after restarts: turn on Launch at Login the first time.
        if !UserDefaults.standard.bool(forKey: "didSetLogin") {
            try? SMAppService.mainApp.register()
            UserDefaults.standard.set(true, forKey: "didSetLogin")
        }
        updateLogin()
        sync(force: true)
        timer = Timer.scheduledTimer(withTimeInterval: 30, repeats: true) { [weak self] _ in self?.sync(force: false) }
    }

    private func sync(force: Bool) {
        let src = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent(".ghs-planner/widget.json")
        guard let dir = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroupID) else {
            status.title = "Homework: shared folder unavailable"; return
        }
        let dst = dir.appendingPathComponent("planner.json")
        guard let data = try? Data(contentsOf: src) else {
            status.title = "Homework: turn on sharing in the Planner"
            if FileManager.default.fileExists(atPath: dst.path) {
                try? FileManager.default.removeItem(at: dst)   // sharing was turned off
                lastData = nil
                WidgetCenter.shared.reloadAllTimelines()
            }
            if force { WidgetCenter.shared.reloadAllTimelines() }
            return
        }
        let f = DateFormatter(); f.timeStyle = .short
        status.title = "Homework: synced \(f.string(from: Date()))"
        if !force && data == lastData { return }
        try? FileManager.default.createDirectory(at: dir, withIntermediateDirectories: true)
        try? data.write(to: dst, options: .atomic)
        lastData = data
        WidgetCenter.shared.reloadAllTimelines()
    }

    @objc private func refreshNow() { sync(force: true) }

    @objc private func toggleLogin() {
        if SMAppService.mainApp.status == .enabled { try? SMAppService.mainApp.unregister() }
        else { try? SMAppService.mainApp.register() }
        updateLogin()
    }
    private func updateLogin() { login.state = SMAppService.mainApp.status == .enabled ? .on : .off }
}

/// Shared folder between this helper and the widget (set in project.yml from your Team ID).
let appGroupID = Bundle.main.object(forInfoDictionaryKey: "GHSAppGroup") as? String ?? ""
