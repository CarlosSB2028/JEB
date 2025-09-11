export interface ProjectList {
    id: number;
    name: string;
    email: string;
    legal_status: string;
    address: string;
    phone: string;
    sector: string;
    maturity: string;
    likes?: number;
    dislikes?: number;
    views?: number;
}
