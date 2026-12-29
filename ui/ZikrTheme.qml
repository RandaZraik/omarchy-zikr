import QtQuick
import qs.Commons
import qs.Commons as Commons

QtObject {
    function blend(base, tint, amount) {
        var weight = Util.clamp(amount || 0, 0, 1);
        return Qt.rgba(
            base.r * (1 - weight) + tint.r * weight,
            base.g * (1 - weight) + tint.g * weight,
            base.b * (1 - weight) + tint.b * weight,
            1
        );
    }

    function elevated(base, amount) {
        var lift = Util.clamp(amount || 0, 0, 0.5);
        var nextLightness = base.hslLightness < 0.5
            ? Math.min(0.96, base.hslLightness + lift)
            : Math.max(0.04, base.hslLightness - lift);
        return Qt.hsla(base.hslHue,
            base.hslSaturation * surfaceSaturationScale, nextLightness, base.a);
    }

    function desaturated(base, saturationScale) {
        var hue = base.hslHue >= 0 ? base.hslHue : 0;
        return Qt.hsla(hue, base.hslSaturation * saturationScale,
            base.hslLightness, base.a);
    }

    function semanticTone(hue, saturation, darkLightness, lightLightness) {
        return Qt.hsla(hue, saturation,
            panel.hslLightness < 0.5 ? darkLightness : lightLightness, 1);
    }

    function accentTone(base) {
        var hue = base.hslHue >= 0 ? base.hslHue : 0.58;
        var saturation = Math.max(0.5,
            Math.min(0.72, base.hslSaturation * 1.08));
        return semanticTone(hue, saturation, 0.65, 0.34);
    }

    readonly property color panel: Commons.Color.popups.background
    readonly property color text: Commons.Color.popups.text
    readonly property color accent: Commons.Color.accent
    readonly property color danger: Commons.Color.urgent
    readonly property color popupText: Commons.Color.popups.text
    readonly property color popupBackground: Commons.Color.popups.background
    readonly property color popupBorder: Commons.Color.popups.border

    readonly property real surfaceSaturationScale: 0.82
    readonly property real surfaceLift: 0.035

    readonly property color neutralText: desaturated(text, 0.12)
    readonly property color mutedText: blend(panel, neutralText, 0.62)
    readonly property color bodyText: blend(panel, neutralText, 0.9)
    readonly property color devotionalText: blend(panel, neutralText, 0.98)
    readonly property color categoryText: blend(neutralText, accentTone(accent), 0.88)
    readonly property color surface: elevated(panel, surfaceLift)
    readonly property color chromeSurface: surface
    readonly property color navigationSurface: chromeSurface
    readonly property color controlSurface: chromeSurface
    readonly property color disclosureSurface: chromeSurface
    readonly property color disclosureHoverSurface: elevated(chromeSurface, 0.018)
    readonly property color metadataValue: blend(panel, neutralText, 0.78)
    readonly property color gradeText: blend(neutralText,
        semanticTone(0.39, 0.56, 0.64, 0.32), 0.88)
    readonly property color hairline: Util.alpha(text, 0.12)
    readonly property color accentRail: Util.alpha(accent, 0.72)
    readonly property color rowHoverMarker: Util.alpha(accent, 0.42)
    readonly property color chapterMarker: Util.alpha(accent, 0.9)
    readonly property color progressTrack: Util.alpha(text, 0.1)
    readonly property color transparent: Util.alpha(panel, 0)

    function barTrack(base) {
        return Util.alpha(base, 0.16);
    }

    function libraryRowSurface(selectedRow, hoveredRow) {
        return selectedRow ? Style.selectedFillFor(text, accent)
            : hoveredRow ? Style.hoverFillFor(text, accent)
            : Style.normalFillFor(text, accent);
    }

    function libraryRowBorder(selectedRow, hoveredRow) {
        return selectedRow ? Style.selectedBorderFor(text, accent)
            : hoveredRow ? Style.hoverBorderFor(text, accent)
            : transparent;
    }

    function popupScrollThumb(pressed, hovered) {
        return Util.alpha(popupText, pressed ? 0.72 : hovered ? 0.58 : 0.46);
    }

    readonly property color popupScrollTrack: Util.alpha(popupText, 0.1)

    readonly property int radius: Math.max(6, Style.cornerRadius)
    readonly property int borderWidth: Math.max(1, Style.normalBorderWidth)
    readonly property real disabledOpacity: 0.42
    readonly property real dimmedOpacity: 0.5
    readonly property real subtleDividerStrength: 0.08
    readonly property real controlDividerStrength: 0.08
    readonly property int fastMotionDuration: 120
    readonly property int readingStageMinHeight: Style.space(104)
    readonly property int readingStageHorizontalInset: Style.space(32)
    readonly property real readingTextScale: 0.82
}
