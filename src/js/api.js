const REQUESTS_KEY = "printSolutions.requests.v1";

function getConfig() {
    return window.PRINT_SOLUTIONS_CONFIG || {};
}

function readRequests() {
    const stored = localStorage.getItem(REQUESTS_KEY);
    if (!stored) return [];

    try {
        const records = JSON.parse(stored);
        if (!Array.isArray(records)) throw new Error("Stored requests are not a list.");
        return records;
    } catch (error) {
        throw new Error(`Could not read saved requests: ${error.message}`);
    }
}

function writeRequests(records) {
    try {
        localStorage.setItem(REQUESTS_KEY, JSON.stringify(records));
    } catch (error) {
        throw new Error(`Could not save this request in the browser: ${error.message}`);
    }
}

function createRequestId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return `PS-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export async function loadCatalog() {
    const response = await fetch("data/products.json");
    if (!response.ok) {
        throw new Error(`Catalog could not be loaded (HTTP ${response.status}).`);
    }

    const catalog = await response.json();
    if (!catalog || !Array.isArray(catalog.products) || !catalog.currency) {
        throw new Error("The catalog data has an invalid format.");
    }
    return catalog;
}

export function getLocalRequests() {
    return readRequests();
}

export function updateLocalRequest(id, updates) {
    const records = readRequests();
    const index = records.findIndex((record) => record.id === id);
    if (index < 0) throw new Error("The selected request was not found.");

    records[index] = { ...records[index], ...updates };
    writeRequests(records);
    return records[index];
}

async function postToAppsScript(url, record) {
    const response = await fetch(url, {
        method: "POST",
        body: JSON.stringify({ action: "create", record })
    });
    if (!response.ok) {
        throw new Error(`Google Apps Script returned HTTP ${response.status}.`);
    }
    const result = await response.json();
    if (result.ok !== true) {
        throw new Error("Google Apps Script did not confirm that the request was saved.");
    }
}

async function sendEmail(emailConfig, record) {
    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            service_id: emailConfig.serviceId,
            template_id: emailConfig.templateId,
            user_id: emailConfig.publicKey,
            template_params: {
                request_id: record.id,
                request_type: record.type,
                customer_name: record.customer.name,
                customer_email: record.customer.email,
                customer_phone: record.customer.phone || "Not provided",
                request_summary: JSON.stringify(record, null, 2)
            }
        })
    });

    if (!response.ok) {
        const details = await response.text();
        throw new Error(`EmailJS returned HTTP ${response.status}: ${details}`);
    }
}

export async function submitRequest(request) {
    if (!request || !["order", "quote"].includes(request.type)) {
        throw new Error("Choose whether this is an order or a quote request.");
    }
    if (!request.customer || !request.customer.name || !request.customer.email) {
        throw new Error("A customer name and email address are required.");
    }
    if (!Array.isArray(request.items) || request.items.length === 0) {
        throw new Error("Add at least one product before submitting.");
    }

    const config = getConfig();
    const emailjs = config.emailjs || {};
    const hasPartialEmailConfig = Object.values(emailjs).some(Boolean)
        && !(emailjs.serviceId && emailjs.templateId && emailjs.publicKey);
    if (hasPartialEmailConfig) {
        throw new Error("EmailJS configuration is incomplete. Set serviceId, templateId, and publicKey in js/config.js.");
    }

    const record = {
        ...request,
        id: createRequestId(),
        createdAt: new Date().toISOString(),
        status: "Received",
        delivery: "pending"
    };
    writeRequests([record, ...readRequests()]);

    const tasks = [];
    if (config.appsScriptUrl) {
        tasks.push({
            name: "Google Sheets",
            run: () => postToAppsScript(config.appsScriptUrl, record)
        });
    }

    if (emailjs.serviceId && emailjs.templateId && emailjs.publicKey) {
        tasks.push({
            name: "EmailJS",
            run: () => sendEmail(emailjs, record)
        });
    }

    if (tasks.length === 0) {
        updateLocalRequest(record.id, { delivery: "local-demo" });
        return { record, mode: "local-demo", integrations: [] };
    }

    const results = await Promise.all(tasks.map(async (task) => {
        try {
            await task.run();
            return { name: task.name, ok: true };
        } catch (error) {
            return { name: task.name, ok: false, error };
        }
    }));
    const failed = results.filter((result) => !result.ok);

    if (failed.length > 0) {
        updateLocalRequest(record.id, { delivery: "failed" });
        const details = failed.map((result) => `${result.name}: ${result.error.message}`).join("; ");
        throw new Error(`Request ${record.id} was saved in this browser, but delivery failed. ${details}`);
    }

    updateLocalRequest(record.id, { delivery: "sent" });
    return { record, mode: "sent", integrations: results.map((result) => result.name) };
}