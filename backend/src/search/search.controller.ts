import { Controller, Get, Query, SetMetadata } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { IS_PUBLIC_KEY } from '../auth/guards/jwt.guard';
import { PaginationDto } from '../common/dto/pagination.dto';

@ApiTags('Search')
@SetMetadata(IS_PUBLIC_KEY, true)
@Controller('search')
export class SearchController {
  constructor(private service: SearchService) {}

  @Get('creators')
  @ApiOperation({ summary: 'Full-text search creators with filters' })
  @ApiQuery({ name: 'query', required: false })
  @ApiQuery({ name: 'niche', required: false })
  @ApiQuery({ name: 'location', required: false })
  @ApiQuery({ name: 'minFollowers', required: false, type: Number })
  @ApiQuery({ name: 'maxFollowers', required: false, type: Number })
  @ApiQuery({ name: 'minEngagement', required: false, type: Number })
  @ApiQuery({ name: 'isVerified', required: false, type: Boolean })
  @ApiQuery({ name: 'platforms', required: false, isArray: true })
  @ApiQuery({ name: 'sortBy', required: false, enum: ['rating', 'followers', 'engagement'] })
  searchCreators(@Query() query: any) {
    return this.service.searchCreators({
      query: query.query,
      niche: query.niche,
      location: query.location,
      minFollowers: query.minFollowers ? Number(query.minFollowers) : undefined,
      maxFollowers: query.maxFollowers ? Number(query.maxFollowers) : undefined,
      minEngagement: query.minEngagement ? Number(query.minEngagement) : undefined,
      minRating: query.minRating ? Number(query.minRating) : undefined,
      isVerified: query.isVerified === 'true' ? true : query.isVerified === 'false' ? false : undefined,
      platforms: query.platforms ? (Array.isArray(query.platforms) ? query.platforms : [query.platforms]) : undefined,
      page: query.page ? Number(query.page) : 1,
      limit: query.limit ? Number(query.limit) : 20,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    });
  }

  @Get('brands')
  @ApiOperation({ summary: 'Full-text search brands with filters' })
  searchBrands(@Query() query: any) {
    return this.service.searchBrands({
      query: query.query,
      industry: query.industry,
      location: query.location,
      minBudget: query.minBudget ? Number(query.minBudget) : undefined,
      maxBudget: query.maxBudget ? Number(query.maxBudget) : undefined,
      isVerified: query.isVerified === 'true',
      page: query.page ? Number(query.page) : 1,
      limit: query.limit ? Number(query.limit) : 20,
    });
  }

  @Get('campaigns')
  @ApiOperation({ summary: 'Full-text search campaigns with filters' })
  searchCampaigns(@Query() query: any, @Query() pagination: PaginationDto) {
    return this.service.searchCampaigns(query.q, { niche: query.niche, budgetMin: query.budgetMin, budgetMax: query.budgetMax }, pagination);
  }
}
