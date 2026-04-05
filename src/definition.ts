export type MonthDay= {
    day: string;
    dayMonth: string;
    dayYear: number;
    dayOfTheMonth: number;
}

export interface TaskStep {
    id: string;
    text: string;
    completed: boolean;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type ProjectPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Project {
    id: string;
    name: string;
    vision: string;
    objective: string;
    priority: ProjectPriority;
    color: string;
}
