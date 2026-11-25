import { Controller, Get } from '@nestjs/common';
import { TravelPurposeService } from './travel-purpose.service';

@Controller('travel-purpose')
export class TravelPurposeController {
    constructor(private travelPurposeService: TravelPurposeService) { }

    @Get('/allTravelPurpose')
    getAllTravelPurpose() {
        return this.travelPurposeService.getAllTravelPurpose();
    }
}
