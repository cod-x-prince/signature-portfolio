import { portfolioWork, type WorkItem, type WorkSpec } from '@/content/work';

export interface FormattedWorkItem extends WorkItem {
  index: number;
  titleUppercase: string;
  specs: WorkSpec[];
}

export function adaptWorkItem(item: WorkItem, index: number): FormattedWorkItem {
  return {
    ...item,
    index,
    titleUppercase: item.title.toUpperCase(),
    specs: [
      { label: 'Platform', value: item.platform },
      { label: 'Niche', value: item.niche },
      { label: 'What I Did', value: item.whatIDid },
      { label: 'Result', value: item.result },
    ],
  };
}

export const adaptedPortfolioWork: FormattedWorkItem[] = portfolioWork.map(adaptWorkItem);
