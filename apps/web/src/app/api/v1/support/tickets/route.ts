import {
  createSupportTicket,
  listSupportTickets,
} from "@/server/controllers/supportController";

export async function GET(req: Request) {
  return listSupportTickets(req);
}

export async function POST(req: Request) {
  return createSupportTicket(req);
}
