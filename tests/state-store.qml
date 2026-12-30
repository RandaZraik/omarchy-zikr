import QtQuick
import Quickshell
import Quickshell.Io

// Run with test_state_store.py, which supplies a temporary XDG_STATE_HOME.
ShellRoot {
    id: test
    property var factory
    property var peer
    property var store
    property string mode: Quickshell.env("ZIKR_TEST_MODE")
    property int step: 0

    Component.onCompleted: {
        const home = Quickshell.env("ZIKR_TEST_HOME");
        const path = Quickshell.statePath("omarchy-zikr-state.json");
        if (!home || !path.startsWith(home + "/")) {
            Qt.callLater(Qt.quit);
            return;
        }
        console.log("PROGRESS_PATH", path);
        if (mode === "probe") {
            Qt.callLater(Qt.quit);
            return;
        }
        factory = Qt.createComponent(Quickshell.env("ZIKR_TEST_COMPONENT"));
        if (factory.status !== Component.Ready) {
            console.error(factory.errorString());
            Qt.callLater(Qt.quit);
            return;
        }
        store = factory.createObject(test);
        tick.start();
    }

    FileView {
        id: repair
        preload: false
        onSaved: {
            if (test.mode === "peer")
                test.peer = test.factory.createObject(test);
            else
                test.store.retryLoad();
        }
    }

    Timer {
        id: tick
        interval: 20
        repeat: true
        onTriggered: {
            const s = test.store;
            if (test.step === 0) {
                if (!s.loaded && !s.loadFailed)
                    return;
                if (test.mode === "peer" && !test.peer) {
                    if (repair.path === "") {
                        s.apply(Object.assign({}, s.state, { paused: true }));
                        repair.path = s.statePath;
                        repair.setText("{");
                    }
                    return;
                }
                if (test.peer && !test.peer.loadFailed && !test.peer.loaded)
                    return;
                console.log("RESULT", s.loaded ? "loaded" : "blocked", s.state.personalEntries.length);
                // Attempt both writes even when loading failed.
                if (test.mode !== "migrate") {
                    s.syncSharedState();
                    s.apply(Object.assign({}, s.state, {
                        paused: !s.state.paused, personalEntries: s.state.personalEntries.slice()
                    }));
                    s.flush();
                }
                test.step++;
                if (test.mode === "retry") {
                    repair.path = s.statePath;
                    repair.setText(Quickshell.env("ZIKR_TEST_REPAIR"));
                    return;
                }
            }
            if (test.step === 1 && test.mode === "retry") {
                if (!s.loaded)
                    return;
                console.log("RECOVERED", s.state.personalEntries.length);
                s.apply(Object.assign({}, s.state, { paused: true }));
                s.flush();
                test.step++;
            }
            if (!s.pendingSave && !s.savingProgressText && !s.savingPersonalText)
                Qt.callLater(Qt.quit);
        }
    }
}
