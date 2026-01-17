import { AreasService } from './areas.service';
import { CreateAreaDto } from './dto/create-area.dto';
export declare class AreasController {
    private readonly areasService;
    constructor(areasService: AreasService);
    create(createAreaDto: CreateAreaDto): Promise<{
        name: string;
        latitude: number;
        longitude: number;
        radius: number;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        name: string;
        latitude: number;
        longitude: number;
        radius: number;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
