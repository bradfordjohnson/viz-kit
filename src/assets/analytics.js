const GTM_ID = "GTM-PF2MWQN4";

if (!window.__vizKitAnalyticsInitialized) {
  window.__vizKitAnalyticsInitialized = true;

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });

  const gtmScript = document.createElement("script");
  gtmScript.async = true;
  gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(gtmScript);

    document.addEventListener("click", function (event) {
    var target = event.target.closest(
        'a, button, [role="button"], [data-track-click]'
    );

    if (!target || target.getAttribute("data-track-click") === "false") return;

    var rel = (target.getAttribute("rel") || "").trim() || undefined;

    var isCopyButton = target.classList.contains("observablehq-pre-copy");

    var codeBlock = isCopyButton
        ? target.parentElement?.querySelector("code")
        : null;

    var codeLang =
        target.getAttribute("data-code-lang") ||
        (codeBlock &&
        Array.from(codeBlock.classList)
            .find(function (cls) {
            return cls.startsWith("language-");
            })
            ?.replace(/^language-/, "")) ||
        undefined;

    var childAria = target.querySelector("[aria-label]");
    var childAlt = target.querySelector("[alt]");

    var text = (
        target.getAttribute("data-element-text") ||
        target.getAttribute("aria-label") ||
        target.getAttribute("title") ||
        (childAria && childAria.getAttribute("aria-label")) ||
        (childAlt && childAlt.getAttribute("alt")) ||
        target.innerText ||
        target.textContent ||
        target.getAttribute("alt") ||
        ""
    ).trim();

    var isLink = target.tagName === "A" || target.hasAttribute("href");
    var isButton = target.tagName === "BUTTON" || target.getAttribute("role") === "button";

    var clickData = {
        ui_section:
        target.getAttribute("data-ui-section") ||
        (isCopyButton ? "code_block" : undefined),
        url_rel: isLink ? rel : undefined,
        element_type:
        target.getAttribute("data-element-type") ||
        (isCopyButton ? "code_copy" : isLink ? "link" : isButton ? "button" : target.tagName.toLowerCase()),
        target_url:
        target.getAttribute("data-target-url") ||
        target.getAttribute("href") ||
        undefined,
        element_text: text || undefined,
        code_language: isCopyButton ? codeLang : undefined,
        from_analytics: true
    };

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
        event: "ui_click",
        eventModel: clickData
    });

    // console.info("[Analytics] ui_click", clickData);
    });
}