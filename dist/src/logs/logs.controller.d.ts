import { LogsService } from './logs.service';
export declare class LogsController {
    private readonly logsService;
    constructor(logsService: LogsService);
    findAll(userId?: string, areaId?: string): Promise<({
        area: {
            id: string;
            name: string;
        };
    } & {
        id: string;
        userId: string;
        areaId: string;
        enteredAt: Date;
    })[]>;
}
