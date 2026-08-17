import QtQuick
import qs.Commons
import qs.Ui

Column {
    id: root

    property string label: ""
    property string value: ""
    property string badge: ""
    property color foreground: Color.foreground
    property color accent: Color.accent
    property string fontFamily: Style.font.family
    property string labelFontFamily: fontFamily
    property string badgeFontFamily: fontFamily
    property bool rightToLeft: false
    property bool showDivider: false
    property real textScale: 1

    spacing: Style.space(6)

    PanelSeparator {
        visible: root.showDivider
        width: parent.width
        foreground: root.foreground
        strength: 0.13
    }

    Item {
        width: parent.width
        height: Math.max(heading.implicitHeight, badgePill.height)

        Text {
            id: heading

            anchors.left: root.rightToLeft && badgePill.visible ? badgePill.right : parent.left
            anchors.right: !root.rightToLeft && badgePill.visible ? badgePill.left : parent.right
            anchors.leftMargin: root.rightToLeft && badgePill.visible ? Style.space(8) : 0
            anchors.rightMargin: !root.rightToLeft && badgePill.visible ? Style.space(8) : 0
            anchors.verticalCenter: parent.verticalCenter
            text: root.label
            color: root.accent
            font.family: root.labelFontFamily
            font.pixelSize: Style.font.bodySmall
            font.bold: true
            horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
            elide: Text.ElideRight
        }

        BorderSurface {
            id: badgePill

            visible: root.badge !== ""
            width: visible ? badgeText.implicitWidth + Style.space(14) : 0
            height: visible ? badgeText.implicitHeight + Style.space(5) : 0
            anchors.left: root.rightToLeft ? parent.left : undefined
            anchors.right: root.rightToLeft ? undefined : parent.right
            anchors.verticalCenter: parent.verticalCenter
            radius: height / 2
            color: Util.alpha(root.accent, 0.12)
            borderSpec: Border.flat(Util.alpha(root.accent, 0.32), Style.spacing.hairline)

            Text {
                id: badgeText

                anchors.centerIn: parent
                text: root.badge
                color: root.accent
                font.family: root.badgeFontFamily
                font.pixelSize: Style.font.bodySmall
                font.bold: true
            }
        }
    }

    Text {
        width: parent.width
        text: root.value
        color: root.foreground
        font.family: root.fontFamily
        font.pixelSize: Math.round(Style.font.body * root.textScale)
        lineHeight: 1.32
        lineHeightMode: Text.ProportionalHeight
        wrapMode: Text.WordWrap
        textFormat: Text.PlainText
        horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
    }

}
