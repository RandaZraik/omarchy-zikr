import QtQuick
import QtQuick.Controls
import qs.Commons
import qs.Ui

// Kept local because Omarchy's Dropdown does not expose its popup ListView.
// Its public API stays aligned with qs.Ui.Dropdown; this variant adds scrolling.
Item {
    id: root

    required property ZikrTheme theme
    property string label: ""
    property string value: ""
    property var options: []
    property string fontFamily: Style.font.family
    property int rowHeight: Style.spacing.controlHeight
    property int popupRowHeight: Style.spacing.popupRowHeight
    property bool showLabel: true
    property bool hasCursor: false
    property bool rightToLeft: false
    property bool outlined: true

    readonly property color foreground: theme.text
    readonly property color popupForeground: theme.popupText
    readonly property color background: theme.popupBackground
    readonly property color popupBorder: theme.popupBorder
    readonly property color accent: theme.accent
    readonly property var popupBorderSpec: Border.localOrSurfaceSpec(
        "popups", "border", popupBorder, theme.popupBorder, Style.normalBorderWidth)
    readonly property bool popupOpen: popup.opened

    signal changed(string value)
    signal hovered(bool isHovered)

    LayoutMirroring.enabled: rightToLeft
    LayoutMirroring.childrenInherit: true

    function open() { popup.open(); }
    function close() { popup.close(); }
    function toggle() { popup.opened ? popup.close() : popup.open(); }

    onVisibleChanged: {
        if (!visible)
            close();
    }

    function optionValue(option) {
        return option && typeof option === "object" ? String(option.value) : String(option);
    }

    function optionLabel(option) {
        return option && typeof option === "object" ? String(option.label) : String(option);
    }

    function optionIcon(option) {
        return option && typeof option === "object" && option.icon
            ? String(option.icon) : "";
    }

    function optionDividerBefore(option) {
        return option && typeof option === "object" && option.dividerBefore === true;
    }

    function popupContentHeight() {
        var height = Math.max(0, options.length - 1) * Style.spacing.labelGap
            + Style.spacing.xxs;
        for (var index = 0; index < options.length; index++)
            height += popupRowHeight + (optionDividerBefore(options[index]) ? Style.spacing.sm : 0);
        return height;
    }

    function currentLabel() {
        for (var index = 0; index < options.length; index++) {
            if (optionValue(options[index]) === value)
                return optionLabel(options[index]);
        }
        return value;
    }

    function currentIcon() {
        for (var index = 0; index < options.length; index++) {
            if (optionValue(options[index]) === value)
                return optionIcon(options[index]);
        }
        return "";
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
            LayoutMirroring.enabled: false
            LayoutMirroring.childrenInherit: true

            readonly property bool focused: activeFocus
            readonly property bool hot: triggerHover.hovered || root.hasCursor
            readonly property var stateBorder: Border.controlSpec(
                focused ? "focus" : hot ? "hover-cursor" : "normal",
                root.foreground, root.accent)

            color: !root.outlined && !focused && !hot
                ? root.theme.surface
                : Style.controlFill(focused, hot, root.foreground, root.accent)
            borderSpec: root.outlined
                ? stateBorder : Border.flat(root.theme.transparent, 0)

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
                    event.accepted = true;
                    Qt.callLater(root.close);
                }
            }

            Text {
                id: triggerIcon

                visible: text !== ""
                width: Style.space(20)
                anchors.left: root.rightToLeft ? undefined : parent.left
                anchors.right: root.rightToLeft ? parent.right : undefined
                anchors.verticalCenter: parent.verticalCenter
                anchors.leftMargin: trigger.borderLeft + Style.spacing.controlPaddingX
                anchors.rightMargin: trigger.borderRight + Style.spacing.controlPaddingX
                text: root.currentIcon()
                color: root.foreground
                font.family: Style.font.family
                font.pixelSize: Style.font.iconSmall
                horizontalAlignment: Text.AlignHCenter
            }

            Text {
                anchors.left: root.rightToLeft ? chevron.right
                    : (triggerIcon.visible ? triggerIcon.right : parent.left)
                anchors.right: root.rightToLeft
                    ? (triggerIcon.visible ? triggerIcon.left : parent.right)
                    : chevron.left
                anchors.verticalCenter: parent.verticalCenter
                anchors.leftMargin: root.rightToLeft
                    ? Style.spacing.md
                    : (triggerIcon.visible ? Style.spacing.xs
                        : trigger.borderLeft + Style.spacing.controlPaddingX)
                anchors.rightMargin: root.rightToLeft
                    ? (triggerIcon.visible ? Style.spacing.xs
                        : trigger.borderRight + Style.spacing.controlPaddingX)
                    : Style.spacing.md
                text: root.currentLabel()
                color: root.foreground
                font.family: root.fontFamily
                font.pixelSize: Style.font.body
                elide: Text.ElideRight
                horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
            }

            Text {
                id: chevron

                anchors.left: root.rightToLeft ? parent.left : undefined
                anchors.right: root.rightToLeft ? undefined : parent.right
                anchors.verticalCenter: parent.verticalCenter
                anchors.leftMargin: trigger.borderLeft + Style.spacing.controlGap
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
                    optionList.currentIndex = selected >= 0 ? selected : (optionList.count > 0 ? 0 : -1);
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
                            if (root.optionValue(root.options[index]) === selectedValue)
                                return index;
                        }
                        return -1;
                    }

                    function moveSelection(delta) {
                        var candidate = currentIndex < 0
                            ? (delta > 0 ? 0 : count - 1)
                            : currentIndex + delta;
                        if (candidate < 0 || candidate >= count)
                            return;
                        currentIndex = candidate;
                        positionViewAtIndex(candidate, ListView.Contain);
                    }

                    function selectCurrent() {
                        if (currentIndex < 0 || currentIndex >= root.options.length)
                            return;
                        var selectedValue = root.optionValue(root.options[currentIndex]);
                        root.changed(selectedValue);
                        root.close();
                    }

                    Keys.priority: Keys.BeforeItem
                    Keys.onPressed: function(event) {
                        if (event.key === Qt.Key_Escape) {
                            event.accepted = true;
                            Qt.callLater(root.close);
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
                            color: root.theme.popupScrollThumb(
                                scrollBar.pressed, scrollBar.hovered)
                        }

                        background: Rectangle {
                            implicitWidth: Style.spacing.md
                            radius: width / 2
                            color: root.theme.popupScrollTrack
                        }
                    }

                    delegate: Item {
                        required property var modelData
                        required property int index
                        readonly property bool dividerBefore: root.optionDividerBefore(modelData)

                        width: optionList.width
                        height: root.popupRowHeight + (dividerBefore ? Style.spacing.sm : 0)

                        PanelSeparator {
                            visible: parent.dividerBefore
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.top: parent.top
                            anchors.leftMargin: Style.spacing.controlPaddingX
                            anchors.rightMargin: Style.spacing.controlPaddingX
                            foreground: root.popupForeground
                            strength: root.theme.controlDividerStrength
                        }

                        Rectangle {
                            anchors.left: parent.left
                            anchors.right: parent.right
                            anchors.bottom: parent.bottom
                            height: root.popupRowHeight
                            LayoutMirroring.enabled: false
                            LayoutMirroring.childrenInherit: true
                            color: parent.index === optionList.currentIndex
                                ? Style.hoverFillFor(root.popupForeground, root.accent)
                                : root.theme.transparent

                            Text {
                                id: optionIcon

                                visible: text !== ""
                                width: Style.space(20)
                                anchors.left: root.rightToLeft ? undefined : parent.left
                                anchors.right: root.rightToLeft ? parent.right : undefined
                                anchors.verticalCenter: parent.verticalCenter
                                anchors.leftMargin: Style.spacing.controlPaddingX
                                anchors.rightMargin: Style.spacing.controlPaddingX
                                text: root.optionIcon(parent.parent.modelData)
                                color: parent.parent.index === optionList.currentIndex
                                    ? Style.hoverStateColor(root.popupForeground, root.accent)
                                    : root.popupForeground
                                font.family: Style.font.family
                                font.pixelSize: Style.font.iconSmall
                                horizontalAlignment: Text.AlignHCenter
                            }

                            Text {
                                anchors.left: root.rightToLeft ? parent.left
                                    : (optionIcon.visible ? optionIcon.right : parent.left)
                                anchors.right: root.rightToLeft
                                    ? (optionIcon.visible ? optionIcon.left : parent.right)
                                    : parent.right
                                anchors.verticalCenter: parent.verticalCenter
                                anchors.leftMargin: root.rightToLeft
                                    ? Style.spacing.controlPaddingX
                                        + (scrollBar.visible ? scrollBar.width + Style.spacing.md : 0)
                                    : (optionIcon.visible ? Style.spacing.xs : Style.spacing.controlPaddingX)
                                anchors.rightMargin: root.rightToLeft
                                    ? (optionIcon.visible ? Style.spacing.xs : Style.spacing.controlPaddingX)
                                    : Style.spacing.controlPaddingX
                                        + (scrollBar.visible ? scrollBar.width + Style.spacing.md : 0)
                                text: root.optionLabel(parent.parent.modelData)
                                color: parent.parent.index === optionList.currentIndex
                                    ? Style.hoverStateColor(root.popupForeground, root.accent)
                                    : root.popupForeground
                                font.family: root.fontFamily
                                font.pixelSize: Style.font.body
                                elide: Text.ElideRight
                                horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
                            }

                            MouseArea {
                                anchors.fill: parent
                                hoverEnabled: true
                                cursorShape: Qt.PointingHandCursor
                                onEntered: optionList.currentIndex = parent.parent.index
                                onPositionChanged: optionList.currentIndex = parent.parent.index
                                onClicked: {
                                    optionList.currentIndex = parent.parent.index;
                                    optionList.selectCurrent();
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
