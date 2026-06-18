export const sanitizeMessages  = (msgs: any[]): any[] => {
    if (!Array.isArray(msgs)) return [];

    return msgs.map(msg => {
        let text = msg.text;

        if (typeof text === 'object' && text !== null) {
            if (text.latitude !== undefined && text.longitude !== undefined) {
                text = `📍 Location: ${text.latitude}, ${text.longitude}`;
            } else {
                text = JSON.stringify(text);
            }
        }

        return { ...msg, text: text ?? '' };
    });
};