import QtQuick
import QtQuick.Controls
import qs.Commons
import qs.Ui

FocusScope {
    id: root

    required property ZikrTheme theme
    property QtObject bar: null
    property var settings: ({})
    property var defaults: ({})
    property var fields: []
    property string fontFamily: Style.font.family
    property bool rightToLeft: false
    property var numberFormatter: function(value) { return String(value) }

    property var savedValues: ({})
    property var draft: ({})
    property bool editorsActive: false

    readonly property bool dirty: JSON.stringify(draft) !== JSON.stringify(savedValues)
    property var fieldGroups: []
    readonly property color foreground: theme.text
    readonly property color accent: theme.accent

    signal applyRequested(var values)
    signal closeRequested()

    function conditionsFor(field) {
        var requested = field.visibleWhen;
        return !requested ? [] : Array.isArray(requested) ? requested : [requested];
    }

    function fieldVisible(field, values) {
        var conditions = conditionsFor(field);
        for (var index = 0; index < conditions.length; index++) {
            var condition = conditions[index];
            var current = values && values[condition.key] !== undefined
                ? values[condition.key] : defaults[condition.key];
            if (condition.values && condition.values.indexOf(current) < 0)
                return false;
        }
        return true;
    }

    function fieldAffectsVisibility(key) {
        var source = fields || [];
        for (var fieldIndex = 0; fieldIndex < source.length; fieldIndex++) {
            var conditions = conditionsFor(source[fieldIndex]);
            for (var conditionIndex = 0; conditionIndex < conditions.length; conditionIndex++)
                if (conditions[conditionIndex].key === key)
                    return true;
        }
        return false;
    }

    function groupFields(values, currentValues) {
        var groups = [];
        var source = values || [];
        for (var index = 0; index < source.length; index++) {
            var field = source[index];
            if (!fieldVisible(field, currentValues))
                continue;
            var last = groups.length > 0 ? groups[groups.length - 1] : null;
            if (!last || last.title !== field.group) {
                last = { title: field.group, fields: [] };
                groups.push(last);
            }
            last.fields.push(field);
        }
        return groups;
    }

    function rebuildGroups() {
        fieldGroups = groupFields(fields, draft);
    }

    function mergedValues(source) {
        var result = Util.cloneJson(defaults || {});
        var current = source || {};
        for (var key in current) {
            if (key !== "id" && result[key] !== undefined)
                result[key] = current[key];
        }
        return result;
    }

    function rebuildEditors() {
        editorsActive = false;
        Qt.callLater(function() { root.editorsActive = true; });
    }

    function deactivate() {
        editorsActive = false;
    }

    function reload() {
        savedValues = mergedValues(settings);
        draft = Util.cloneJson(savedValues);
        rebuildGroups();
        rebuildEditors();
    }

    function valueFor(key) {
        return draft && draft[key] !== undefined ? draft[key] : defaults[key];
    }

    function setValue(key, value) {
        if (valueFor(key) === value)
            return;
        var next = Util.cloneJson(draft);
        next[key] = value;
        draft = next;
        if (fieldAffectsVisibility(key))
            rebuildGroups();
    }

    function reset() {
        draft = Util.cloneJson(defaults || {});
        rebuildGroups();
        rebuildEditors();
    }

    function apply() {
        if (!dirty)
            return;
        applyRequested(Util.cloneJson(draft));
    }

    function focusFirst() {
        if (!visible)
            return;
        if (!editorsActive || groupRepeater.count === 0) {
            Qt.callLater(root.focusFirst);
            return;
        }

        root.forceActiveFocus();
        var first = root.nextItemInFocusChain(true);
        if (first && first !== root)
            first.forceActiveFocus();
    }

    onSettingsChanged: if (visible) reload()
    onFieldsChanged: rebuildGroups()
    onDefaultsChanged: rebuildGroups()
    onVisibleChanged: visible ? reload() : deactivate()
    Keys.onEscapePressed: root.closeRequested()

    LayoutMirroring.enabled: rightToLeft
    LayoutMirroring.childrenInherit: true

    Flickable {
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.top: parent.top
        anchors.bottom: parent.bottom
        anchors.topMargin: Style.space(4)
        contentWidth: width
        contentHeight: form.implicitHeight + Style.space(12)
        clip: true
        boundsBehavior: Flickable.StopAtBounds
        interactive: contentHeight > height
        ScrollBar.vertical: ScrollBar { policy: ScrollBar.AsNeeded }

        Column {
            id: form

            width: parent.width
            spacing: Style.space(14)

            Repeater {
                id: groupRepeater

                model: root.visible && root.editorsActive ? root.fieldGroups : []

                delegate: Rectangle {
                    id: groupCard

                    required property var modelData
                    required property int index

                    width: form.width
                    height: groupContent.implicitHeight + Style.space(24)
                    radius: root.theme.radius
                    color: root.theme.surface

                    Column {
                        id: groupContent

                        anchors.fill: parent
                        anchors.margins: Style.space(12)
                        spacing: Style.space(10)

                        Item {
                            width: parent.width
                            height: Style.space(28)

                            Rectangle {
                                width: Style.space(3)
                                height: Style.space(22)
                                anchors.left: parent.left
                                anchors.verticalCenter: parent.verticalCenter
                                radius: width / 2
                                color: root.theme.chapterMarker
                            }

                            Text {
                                anchors.left: parent.left
                                anchors.right: parent.right
                                anchors.leftMargin: Style.space(12)
                                anchors.verticalCenter: parent.verticalCenter
                                text: groupCard.modelData.title
                                color: root.accent
                                font.family: root.fontFamily
                                font.pixelSize: Style.font.subtitle
                                font.bold: true
                                horizontalAlignment: Text.AlignLeft
                                elide: Text.ElideRight
                            }
                        }

                        PanelSeparator {
                            width: parent.width
                            foreground: root.foreground
                            strength: root.theme.controlDividerStrength
                        }

                        Column {
                            width: parent.width
                            spacing: Style.space(10)

                            Repeater {
                                model: groupCard.modelData.fields

                                delegate: Column {
                                    id: fieldDelegate

                                    required property var modelData
                                    required property int index

                                    width: parent.width
                                    spacing: Style.space(10)

                                    PanelSeparator {
                                        visible: fieldDelegate.index > 0
                                        width: parent.width
                                        foreground: root.foreground
                                        strength: root.theme.subtleDividerStrength
                                    }

                                    Loader {
                                        width: parent.width
                                        property var field: fieldDelegate.modelData
                                        sourceComponent: field.type === "boolean" ? booleanEditor
                                            : field.type === "integer" ? integerEditor
                                            : field.type === "string" ? stringEditor
                                            : enumEditor
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    Component {
        id: enumEditor

        Column {
            id: enumEditorRoot

            width: parent.width
            spacing: Style.space(5)
            readonly property var field: parent.field

            Column {
                width: parent.width
                spacing: Style.space(3)

                Text {
                    width: parent.width
                    text: enumEditorRoot.field.label
                    color: root.foreground
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.body
                    font.bold: true
                    horizontalAlignment: Text.AlignLeft
                }

                Text {
                    visible: text !== ""
                    width: parent.width
                    text: enumEditorRoot.field.description || ""
                    color: root.theme.mutedText
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.caption
                    wrapMode: Text.WordWrap
                    horizontalAlignment: Text.AlignLeft
                }
            }

            ScrollableDropdown {
                id: enumPicker

                width: parent.width
                showLabel: false
                value: root.valueFor(parent.field.key)
                options: parent.field.options || []
                rowHeight: Style.space(36)
                theme: root.theme
                fontFamily: root.fontFamily
                rightToLeft: root.rightToLeft
                onChanged: function(value) { root.setValue(parent.field.key, value); }
            }
        }
    }

    Component {
        id: booleanEditor

        Toggle {
            width: parent.width
            readonly property var field: parent.field
            label: field.label
            description: field.description || ""
            checked: root.valueFor(field.key) === true || root.valueFor(field.key) === "true"
            foreground: root.foreground
            accent: root.accent
            fontFamily: root.fontFamily
            onClicked: root.setValue(field.key, !checked)

        }
    }

    Component {
        id: integerEditor

        BorderSurface {
            id: numberEditor

            width: parent.width
            height: parent.field.description ? Style.space(88) : Style.space(66)
            readonly property var field: parent.field
            activeFocusOnTab: true
            radius: Style.cornerRadius
            color: root.theme.surface
            borderSpec: Border.controlSpec(activeFocus ? "focus" : "normal", root.foreground, root.accent)

            function stepBy(delta) {
                var next = Number(root.valueFor(field.key)) + delta * field.step;
                root.setValue(field.key, Math.max(field.minimum, Math.min(field.maximum, next)));
            }

            Keys.onLeftPressed: stepBy(-1)
            Keys.onRightPressed: stepBy(1)
            Keys.onDownPressed: stepBy(-1)
            Keys.onUpPressed: stepBy(1)

            Text {
                id: fieldLabel

                anchors.left: parent.left
                anchors.right: valueBadge.left
                anchors.top: parent.top
                anchors.leftMargin: Style.space(12)
                anchors.rightMargin: Style.space(10)
                anchors.topMargin: Style.space(9)
                text: parent.field.label
                color: root.foreground
                font.family: root.fontFamily
                font.pixelSize: Style.font.body
                font.bold: true
                horizontalAlignment: Text.AlignLeft
                elide: Text.ElideRight
            }

            Text {
                visible: text !== ""
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.top: fieldLabel.bottom
                anchors.leftMargin: Style.space(12)
                anchors.rightMargin: Style.space(12)
                anchors.topMargin: Style.space(4)
                text: parent.field.description || ""
                color: root.theme.mutedText
                font.family: root.fontFamily
                font.pixelSize: Style.font.caption
                wrapMode: Text.WordWrap
                horizontalAlignment: Text.AlignLeft
            }

            Text {
                id: valueBadge

                anchors.right: parent.right
                anchors.top: parent.top
                anchors.rightMargin: Style.space(12)
                anchors.topMargin: Style.space(9)
                text: root.numberFormatter(root.valueFor(parent.field.key))
                color: root.accent
                font.family: root.fontFamily
                font.pixelSize: Style.font.body
                font.bold: true
            }

            PanelSlider {
                anchors.left: parent.left
                anchors.right: parent.right
                anchors.bottom: parent.bottom
                anchors.leftMargin: Style.space(13)
                anchors.rightMargin: Style.space(13)
                anchors.bottomMargin: Style.space(5)
                LayoutMirroring.enabled: false
                LayoutMirroring.childrenInherit: true
                bar: root.bar
                minimum: parent.field.minimum
                maximum: parent.field.maximum
                step: parent.field.step || 1
                integer: true
                tickCount: maximum - minimum <= 8 ? maximum - minimum + 1 : 0
                value: Number(root.valueFor(parent.field.key))
                onMoved: function(value) { root.setValue(parent.field.key, Math.round(value)); }
            }
        }
    }

    Component {
        id: stringEditor

        Column {
            id: stringEditorRoot

            width: parent.width
            spacing: Style.space(5)
            readonly property var field: parent.field

            Column {
                width: parent.width
                spacing: Style.space(3)

                Text {
                    width: parent.width
                    text: stringEditorRoot.field.label
                    color: root.foreground
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.body
                    font.bold: true
                    horizontalAlignment: Text.AlignLeft
                }

                Text {
                    visible: text !== ""
                    width: parent.width
                    text: stringEditorRoot.field.description || ""
                    color: root.theme.mutedText
                    font.family: root.fontFamily
                    font.pixelSize: Style.font.caption
                    wrapMode: Text.WordWrap
                    horizontalAlignment: Text.AlignLeft
                }
            }

            TextField {
                id: stringInput

                width: parent.width
                text: String(root.valueFor(parent.field.key) || "")
                placeholderText: parent.field.placeholder || ""
                foreground: root.foreground
                accent: root.accent
                font.family: root.fontFamily
                onTextEdited: root.setValue(parent.field.key, text)
                onEditingFinished: root.setValue(parent.field.key, text.trim())
            }
        }
    }
}
