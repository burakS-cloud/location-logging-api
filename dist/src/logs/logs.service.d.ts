import { PrismaService } from '../prisma/prisma.service';
export declare class LogsService {
    private prisma;
    constructor(prisma: PrismaService);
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
