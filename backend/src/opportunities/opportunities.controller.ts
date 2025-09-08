import { Controller, Get } from '@nestjs/common';

@Controller('')
export class OpportunitiesController {
  @Get('funding-opportunities')
  getFundingOpportunities() {
    return [
      {
        id: 1,
        title: 'Startup Innovation Grant 2025',
        description: 'Funding for innovative tech startups with focus on AI and ML.',
        deadline: '2025-12-31',
        type: 'Grant'
      },
      {
        id: 2,
        title: 'Green Tech Investment Round',
        description: 'Seed funding for startups working on environmental sustainability.',
        deadline: '2025-10-15',
        type: 'Seed Investment'
      },
      {
        id: 3,
        title: 'Digital Health Accelerator',
        description: 'Funding and mentorship for healthcare technology startups.',
        deadline: '2025-11-30',
        type: 'Accelerator'
      }
    ];
  }

  @Get('project-calls')
  getProjectCalls() {
    return [
      {
        id: 1,
        title: 'Smart City Solutions',
        deadline: '2025-11-20',
        requirements: 'Looking for innovative solutions to urban mobility challenges.'
      },
      {
        id: 2,
        title: 'AI for Education',
        deadline: '2025-12-10',
        requirements: 'Seeking AI-powered tools to improve learning outcomes in schools.'
      },
      {
        id: 3,
        title: 'Sustainable Food Tech',
        deadline: '2026-01-15',
        requirements: 'Projects focusing on reducing waste in food supply chains.'
      }
    ];
  }
}
