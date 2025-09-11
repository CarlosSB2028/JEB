import { IsIn, IsInt } from 'class-validator';

export class StartupEngagementDTO {
  @IsInt()
  userId: number;

  @IsInt()
  startupId: number;

  @IsIn(['like', 'dislike'])
  action: 'like' | 'dislike';
}
