console.log("Email Writer Extension Loaded");

const observer = new MutationObserver((mutations) => {
    let hasComposedElements = false;

    for (const mutation of mutations) {
        const addedNodes = Array.from(mutation.addedNodes);

        hasComposedElements = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (
                node.matches('.aDh, .btc, [role="dialog"]') ||
                node.querySelector('.aDh, .btc, [role="dialog"]')
            )
        );

        if (hasComposedElements) break;
    }

    if (hasComposedElements) {
        injectButton();
    }
});

observer.observe(document.body, { childList: true, subtree: true });


// ✅ Extract email content from Gmail
function getEmailContent() {
    const selectors = ['.h7', '.a3s.aiL', '.gmail_quote', '[role="presentation"]'];

    for (let selector of selectors) {
        const el = document.querySelector(selector);
        if (el && el.innerText.trim() !== "") {
            return el.innerText.trim();
        }
    }

    return "Write a professional email reply";
}


// ✅ Inject Button
function injectButton() {
    const composeBox = document.querySelector('.aDh');

    if (!composeBox || document.getElementById('ai-btn')) return;

    const btn = document.createElement('button');
    btn.innerText = "Generate AI Email";
    btn.id = "ai-btn";

    btn.style.margin = "10px";
    btn.style.padding = "8px";
    btn.style.cursor = "pointer";

    btn.onclick = async () => {
        console.log("Button clicked");

        const emailContent = getEmailContent();

        // 🔄 Loading state
        btn.innerText = "Generating...";
        btn.disabled = true;

        try {
            const res = await fetch("http://localhost:8080/api/email/generate", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    emailContent: emailContent,
                    tone: "professional"
                })
            });

            // ✅ IMPORTANT FIX
            const data = await res.text();  

            console.log("AI Response:", data);

            // ✅ Insert into compose box
            const editable = document.querySelector('[role="textbox"]');
            if (editable) {
                editable.innerText = data;
            }

        } catch (err) {
            console.error("FETCH ERROR:", err);
        } finally {
            btn.innerText = "Generate AI Email";
            btn.disabled = false;
        }
    };

    composeBox.appendChild(btn);
}