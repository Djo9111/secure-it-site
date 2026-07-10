// Coordonnees de contact centralisees, un seul endroit a modifier
export const CONTACT = {
    phoneDisplay: "+221 77 659 87 50",
    phoneHref: "tel:+221776598750",
    whatsappNumber: "221776598750",
    email: "lmagicien526@gmail.com",
};

export function whatsappUrl(message: string) {
    return `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}