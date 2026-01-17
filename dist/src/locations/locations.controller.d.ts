import { LocationsService } from './locations.service';
import { CreateLocationDto } from './dto/create-location.dto';
export declare class LocationsController {
    private readonly locationsService;
    constructor(locationsService: LocationsService);
    create(createLocationDto: CreateLocationDto): Promise<{
        location: {
            latitude: number;
            longitude: number;
        };
        enteredAreas: {
            id: string;
            name: string;
        }[];
        newLogs: number;
        message: string;
    }>;
}
