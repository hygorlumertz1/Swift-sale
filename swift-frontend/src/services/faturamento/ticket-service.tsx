import { GenericCrudService } from '../crud/generic-crud.ts'
import { Tickets } from '../../models/ticket.ts'

const endpoint = '/pdv/vendas'
export class TicketsService extends GenericCrudService<Tickets> {

    async getAllTickets(): Promise<Tickets[]> {
        return this.list(endpoint)
    }
}