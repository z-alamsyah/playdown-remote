// Runs in every page the Web tab shows, in a world of its own: the page can
// neither see it nor call it. It tells the phone when a text field takes the
// focus, and hands lists over: a list opens as a window of the computer, which
// is not part of the picture.
(() => {
  if (globalThis.playdownPick) return;
  const tell = (m) => playdownTell(JSON.stringify(m));
  const NO_TEXT = /^(button|checkbox|color|file|hidden|image|radio|range|reset|submit)$/;
  const takesText = (e) =>
    !!e && (e.isContentEditable ||
      ((e.tagName === "TEXTAREA" || (e.tagName === "INPUT" && !NO_TEXT.test(e.type))) && !e.readOnly && !e.disabled));
  const focused = () => {
    let e = document.activeElement;
    while (e && e.shadowRoot && e.shadowRoot.activeElement) e = e.shadowRoot.activeElement;
    return takesText(e) ? e : null;
  };

  let was = null;
  const look = () => {
    const now = focused();
    if (now === was) return;
    was = now;
    tell({ focus: !!now, password: !!now && now.type === "password" });
  };
  // After the event: moving from field to field is one change, not two.
  addEventListener("focusin", () => setTimeout(look), true);
  addEventListener("focusout", () => setTimeout(look), true);
  // The phone's keyboard opened and took half of the page.
  addEventListener("resize", () => { if (was) was.scrollIntoView({ block: "center" }); });

  let list = null;
  addEventListener("mousedown", (ev) => {
    const s = ev.composedPath().find((n) => n.tagName === "SELECT");
    if (!s || s.disabled || s.multiple || s.size > 1) return;
    ev.preventDefault();
    s.focus();
    list = s;
    tell({ select: Array.from(s.options).slice(0, 500).map((o) => [o.label.slice(0, 200), !o.disabled]), at: s.selectedIndex });
  }, true);
  globalThis.playdownPick = (i) => {
    const s = list;
    list = null;
    if (!s || !s.options[i] || i === s.selectedIndex) return;
    s.selectedIndex = i;
    for (const kind of ["input", "change"]) s.dispatchEvent(new Event(kind, { bubbles: true }));
  };
})();
