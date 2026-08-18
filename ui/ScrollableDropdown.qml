import QtQuick
import QtQuick.Controls
import qs.Commons
import qs.Ui

// Kept local because Omarchy's Dropdown does not expose its popup ListView.
// Its public API stays aligned with qs.Ui.Dropdown; this variant adds scrolling.
Item {
    id: root

    property string label: ""
    property string value: ""
    property var options: []
    property color foreground: Color.popups.text
    property color background: Color.popups.background
    property color popupBorder: Color.popups.border
    property color accent: Color.accent
    property string fontFamily: Style.font.family
    property int rowHeight: Style.spacing.controlHeight
    property int popupRowHeight: Style.spacing.popupRowHeight
    property bool showLabel: true
    property bool hasCursor: false

    readonly property var popupBorderSpec: Border.localOrSurfaceSpec(
        "popups", "border", popupBorder, Color.popups.border, Style.normalBorderWidth)
    readonly property bool popupOpen: popup.opened

    signal changed(string value)
    signal hovered(bool isHovered)

    function open() { popup.open(); }
    function close() { popup.close(); }
    function toggle() { popup.opened ? popup.close() : popup.open(); }

    function optionValue(option) {
        if (!optionIsSelectable(option))
            return "";
        return option && typeof option === "object" ? String(option.value) : String(option);
    }

    function optionLabel(option) {
        return option && typeof option === "object" ? String(option.label) : String(option);
    }

    function optionIsSection(option) {
        return option && typeof option === "object" && option.type === "section";
    }

    function optionIsSeparator(option) {
        return option && typeof option === "object" && option.type === "separator";
    }

    function optionIsSelectable(option) {
        return !optionIsSection(option) && !optionIsSeparator(option);
    }

    function optionHeight(option) {
        if (optionIsSection(option))
            return Style.space(28);
        return optionIsSeparator(option) ? Style.space(9) : popupRowHeight;
    }

    function popupContentHeight() {
        var height = Math.max(0, options.length - 1) * Style.spacing.labelGap;
        for (var index = 0; index < options.length; index++)
            height += optionHeight(options[index]);
        return height + Style.spacing.xxs;
    }

    function currentLabel() {
        for (var index = 0; index < options.length; index++) {
            if (optionIsSelectable(options[index]) && optionValue(options[index]) === value)
                return optionLabel(options[index]);
        }
        return value;
    }

    implicitWidth: Style.spacing.dropdownWidth
    implicitHeight: showLabel && label !== ""
        ? rowHeight + Style.spacing.huge : rowHeight

    Column {
        anchors.fill: parent
        spacing: Style.spacing.labelGap

        Text {
            visible: root.showLabel && root.label !== ""
            text: root.label
            color: Qt.darker(root.foreground, 1.4)
            font.family: root.fontFamily
            font.pixelSize: Style.font.caption
            font.bold: true
        }

        BorderSurface {
            id: trigger

            width: parent.width
            height: root.rowHeight
            radius: Style.cornerRadius
            activeFocusOnTab: true

            readonly property bool focused: activeFocus
            readonly property bool hot: triggerHover.hovered || root.hasCursor
            readonly property var stateBorder: Border.controlSpec(
                focused ? "focus" : hot ? "hover-cursor" : "normal",
                root.foreground, root.accent)

            color: Style.controlFill(focused, hot, root.foreground, root.accent)
            borderSpec: stateBorder

            HoverHandler {
                id: triggerHover
                onHoveredChanged: root.hovered(hovered)
            }

            Keys.onPressed: function(event) {
                if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter
                        || event.key === Qt.Key_Space || event.key === Qt.Key_Down) {
                    root.toggle();
                    event.accepted = true;
                } else if (event.key === Qt.Key_Escape && popup.opened) {
                    root.close();
                    event.accepted = true;
                }
            }

            Text {
                anchors.left: parent.left
                anchors.right: chevron.left
                anchors.verticalCenter: parent.verticalCenter
                anchors.leftMargin: trigger.borderLeft + Style.spacing.controlPaddingX
                anchors.rightMargin: trigger.borderRight + Style.spacing.md
                text: root.currentLabel()
                color: root.foreground
                font.family: root.fontFamily
                font.pixelSize: Style.font.body
                elide: Text.ElideRight
            }

            Text {
                id: chevron

                anchors.right: parent.right
                anchors.verticalCenter: parent.verticalCenter
                anchors.rightMargin: trigger.borderRight + Style.spacing.controlGap
                text: "󰅀"
                color: Qt.darker(root.foreground, 1.2)
                font.family: root.fontFamily
                font.pixelSize: Style.font.body
            }

            MouseArea {
                anchors.fill: parent
                cursorShape: Qt.PointingHandCursor
                onClicked: {
                    trigger.forceActiveFocus();
                    root.toggle();
                }
            }

            Popup {
                id: popup

                x: 0
                y: trigger.height + Style.spacing.xxs
                width: trigger.width
                implicitHeight: Math.min(
                    root.popupContentHeight(),
                    root.popupRowHeight * 8 + 7 * Style.spacing.labelGap
                        + Style.spacing.xxs)
                padding: Style.spacing.hairline
                leftPadding: Border.left(root.popupBorderSpec) + Style.spacing.hairline
                rightPadding: Border.right(root.popupBorderSpec) + Style.spacing.hairline
                topPadding: Border.top(root.popupBorderSpec) + Style.spacing.hairline
                bottomPadding: Border.bottom(root.popupBorderSpec) + Style.spacing.hairline
                focus: true

                background: BorderSurface {
                    color: root.background
                    borderSpec: root.popupBorderSpec
                    radius: Style.cornerRadius
                }

                onOpened: {
                    var selected = optionList.indexOfValue(root.value);
                    optionList.currentIndex = selected >= 0 ? selected : optionList.firstSelectableIndex();
                    optionList.forceActiveFocus();
                    Qt.callLater(function() {
                        optionList.positionViewAtIndex(optionList.currentIndex, ListView.Contain);
                    });
                }

                contentItem: ListView {
                    id: optionList

                    spacing: Style.spacing.labelGap
                    implicitHeight: contentHeight
                    clip: true
                    boundsBehavior: Flickable.StopAtBounds
                    model: root.options
                    currentIndex: -1

                    function indexOfValue(selectedValue) {
                        for (var index = 0; index < root.options.length; index++) {
                            if (root.optionIsSelectable(root.options[index])
                                    && root.optionValue(root.options[index]) === selectedValue)
                                return index;
                        }
                        return -1;
                    }

                    function firstSelectableIndex() {
                        for (var index = 0; index < root.options.length; index++) {
                            if (root.optionIsSelectable(root.options[index]))
                                return index;
                        }
                        return -1;
                    }

                    function moveSelection(delta) {
                        var candidate = currentIndex;
                        if (candidate < 0)
                            candidate = delta > 0 ? -1 : count;
                        do {
                            candidate += delta;
                        } while (candidate >= 0 && candidate < count
                            && !root.optionIsSelectable(root.options[candidate]));
                        if (candidate < 0 || candidate >= count)
                            return;
                        currentIndex = candidate;
                        positionViewAtIndex(candidate, ListView.Contain);
                    }

                    function selectCurrent() {
                        if (currentIndex < 0 || currentIndex >= root.options.length)
                            return;
                        if (!root.optionIsSelectable(root.options[currentIndex]))
                            return;
                        var selectedValue = root.optionValue(root.options[currentIndex]);
                        root.changed(selectedValue);
                        root.close();
                    }

                    Keys.priority: Keys.BeforeItem
                    Keys.onPressed: function(event) {
                        if (event.key === Qt.Key_Escape) {
                            root.close();
                            event.accepted = true;
                        } else if (event.key === Qt.Key_Down || event.text === "j") {
                            optionList.moveSelection(1);
                            event.accepted = true;
                        } else if (event.key === Qt.Key_Up || event.text === "k") {
                            optionList.moveSelection(-1);
                            event.accepted = true;
                        } else if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter) {
                            optionList.selectCurrent();
                            event.accepted = true;
                        }
                    }

                    ScrollBar.vertical: ScrollBar {
                        id: scrollBar

                        policy: ScrollBar.AsNeeded
                        interactive: true
                        width: Style.spacing.md

                        contentItem: Rectangle {
                            implicitWidth: Style.spacing.md
                            radius: width / 2
                            color: Util.alpha(root.foreground,
                                scrollBar.pressed ? 0.72 : scrollBar.hovered ? 0.58 : 0.46)
                        }

                        background: Rectangle {
                            implicitWidth: Style.spacing.md
                            radius: width / 2
                            color: Util.alpha(root.foreground, 0.10)
                        }
                    }

                    delegate: Rectangle {
                        required property var modelData
                        required property int index

                        width: optionList.width
                        height: root.optionHeight(modelData)
                        color: root.optionIsSelectable(modelData) && index === optionList.currentIndex
                            ? Style.hoverFillFor(root.foreground, root.accent)
                            : "transparent"

                        PanelSeparator {
                            visible: root.optionIsSeparator(parent.modelData)
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.verticalCenter: parent.verticalCenter
                            foreground: root.foreground
                            strength: 0.13
                        }

                        PanelSectionHeader {
                            visible: root.optionIsSection(parent.modelData)
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.bottom: parent.bottom
                            anchors.leftMargin: Style.spacing.controlPaddingX
                            anchors.rightMargin: Style.spacing.controlPaddingX
                                + (scrollBar.visible ? scrollBar.width + Style.spacing.md : 0)
                            anchors.bottomMargin: Style.spacing.xs
                            text: root.optionLabel(parent.modelData)
                            foreground: root.foreground
                            fontFamily: root.fontFamily
                            fontSize: Style.font.caption
                            elide: Text.ElideRight
                        }

                        Text {
                            visible: root.optionIsSelectable(parent.modelData)
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.verticalCenter: parent.verticalCenter
                            anchors.leftMargin: Style.spacing.controlPaddingX
                            anchors.rightMargin: Style.spacing.controlPaddingX
                                + (scrollBar.visible ? scrollBar.width + Style.spacing.md : 0)
                            text: root.optionLabel(parent.modelData)
                            color: parent.index === optionList.currentIndex
                                ? Style.hoverStateColor(root.foreground, root.accent)
                                : root.foreground
                            font.family: root.fontFamily
                            font.pixelSize: Style.font.body
                            elide: Text.ElideRight
                        }

                        MouseArea {
                            visible: root.optionIsSelectable(parent.modelData)
                            anchors.fill: parent
                            hoverEnabled: true
                            cursorShape: Qt.PointingHandCursor
                            onEntered: optionList.currentIndex = parent.index
                            onPositionChanged: optionList.currentIndex = parent.index
                            onClicked: {
                                optionList.currentIndex = parent.index;
                                optionList.selectCurrent();
                            }
                        }
                    }
                }
            }
        }
    }
}
