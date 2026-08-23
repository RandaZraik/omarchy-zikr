import QtQuick
import QtQuick.Controls as QQC
import qs.Commons
import qs.Ui

Column {
    id: root

    required property ZikrTheme theme
    property string label: ""
    property string placeholderText: ""
    property alias text: editor.text
    property string fontFamily: Style.font.family
    property real fontSize: Style.font.body
    property bool rightToLeft: false
    property int fieldHeight: Style.space(92)
    readonly property color foreground: theme.text
    readonly property color accent: theme.accent
    function forceEditorFocus() {
        editor.forceActiveFocus();
    }

    spacing: Style.space(6)

    Text {
        width: parent.width
        text: root.label
        color: root.foreground
        font.family: root.fontFamily
        font.pixelSize: Style.font.bodySmall
        font.bold: true
        horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
    }

    BorderSurface {
        width: parent.width
        height: root.fieldHeight
        radius: Style.cornerRadius
        color: Style.controlFill(editor.activeFocus, editor.hovered, root.foreground, root.accent)
        borderSpec: Border.controlSpec(editor.activeFocus ? "focus" : (editor.hovered ? "hover-cursor" : "normal"), root.foreground, root.accent)

        QQC.TextArea {
            id: editor

            anchors.fill: parent
            leftPadding: Style.space(10)
            rightPadding: Style.space(10)
            topPadding: Style.space(8)
            bottomPadding: Style.space(8)
            color: root.foreground
            selectionColor: Style.selectionFillFor(root.foreground, root.accent)
            selectedTextColor: root.foreground
            placeholderText: root.placeholderText
            placeholderTextColor: Qt.darker(root.foreground, 1.6)
            font.family: root.fontFamily
            font.pixelSize: root.fontSize
            horizontalAlignment: root.rightToLeft ? Text.AlignRight : Text.AlignLeft
            wrapMode: TextEdit.Wrap
            selectByMouse: true
            background: null
        }
    }
}
