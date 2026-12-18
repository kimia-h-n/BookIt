import { db } from '../mockDb';
import { reply } from '../core/response';

export async function getCompanies() {
    const companies = await db.read(d => d.companies);
    return reply(companies);
}