import { getUsers } from '../actions/get-users';
import { UpsertTicketDialog } from './upsert-ticket-dialog';

export async function UpsertTicketDialogData() {
    const users = await getUsers();
    return <UpsertTicketDialog users={users} />;
}
