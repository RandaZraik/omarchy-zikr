import "../lib/Library.js" as Library
import "../lib/Notifications.js" as Notifications
import "../lib/Plugin.js" as Plugin
import "../lib/Presentation.js" as Presentation
import "../lib/Session.js" as Session
import QtQuick
import Quickshell

QtObject {
    id: root

    required property var stateStore
    required property date now
    required property bool notificationsEnabled
    required property int frequency
    required property string unit
    required property int deliveryHour
    required property int durationSeconds
    required property string collection
    required property string language

    readonly property string signature: Notifications.scheduleSignature(frequency, unit, deliveryHour)
    property Connections stateConnections: Connections {
        target: root.stateStore
        function onLoadedChanged() {
            if (root.stateStore.loaded)
                Qt.callLater(function() { root.check(root.now); });
        }
    }

    signal commitRequested(var state)

    function send(entry) {
        if (!entry || !Library.validEntryId(entry.id, stateStore.latestState()))
            return;
        var title = Presentation.categoryText(entry, language);
        var body = Presentation.truncateText(entry.arabic, Notifications.BODY_MAX_CLUSTERS);
        var clickCommand = "omarchy-shell " + Plugin.ID + " openEntry " + entry.id;
        Quickshell.execDetached([
            "omarchy-notification-send",
            "--app-name", Plugin.APP_NAME,
            "--glyph", Plugin.NOTIFICATION_GLYPH,
            "--exec", clickCommand,
            title,
            body,
            "--expire-time", String(Notifications.durationMilliseconds(durationSeconds))
        ]);
    }

    function check(date) {
        if (!stateStore.loaded)
            return;

        var now = Notifications.normalizeDate(date);
        var latest = stateStore.latestState();
        if (!notificationsEnabled) {
            commitRequested(Notifications.clearScheduleState(latest));
            return;
        }

        var scheduled = Notifications.scheduleState(
            latest, now, frequency, unit, deliveryHour);
        if (scheduled !== latest) {
            commitRequested(scheduled);
            return;
        }

        var dueAt = Number(scheduled.notificationNextAt);
        if (!Number.isFinite(dueAt) || dueAt > now.getTime())
            return;
        var bucket = scheduled.notificationScheduleSignature + ":" + dueAt;
        if (!Session.claimNotification(bucket))
            return;

        latest = stateStore.latestState();
        if (Number(latest.notificationNextAt) !== dueAt
                || latest.notificationScheduleSignature !== scheduled.notificationScheduleSignature)
            return;

        var pool = Library.entriesForCollection(collection, now, latest);
        if (pool.length === 0 && collection !== "All")
            pool = Library.entriesForCollection("All", now, latest);
        var selection = Notifications.chooseEntry(
            pool, latest.lastNotificationId, latest.notificationSeed);
        var nextState = Object.assign({}, latest, {
            notificationNextAt: Notifications.followingScheduledAt(
                now, dueAt, frequency, unit, deliveryHour),
            notificationSeed: selection.seed,
            lastNotificationId: selection.entry ? selection.entry.id : latest.lastNotificationId
        });
        commitRequested(nextState);
        if (selection.entry)
            send(selection.entry);
    }

    onNowChanged: if (notificationsEnabled) root.check(now)
    onSignatureChanged: Qt.callLater(function() { root.check(root.now); })
    onNotificationsEnabledChanged: Qt.callLater(function() { root.check(root.now); })
    Component.onCompleted: Qt.callLater(function() { root.check(root.now); })

}
