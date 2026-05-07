export enum UserRole {
    ADMIN = 'ADMIN',
    MEMBER = 'MEMBER',
}

export enum ProjectRole {
    PROJECT_ADMIN = 'PROJECT_ADMIN',
    PROJECT_MEMBER = 'PROJECT_MEMBER',
}

export enum TaskStatus {
    TODO = 'TODO',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    BLOCKED = 'BLOCKED',
}

export enum TaskPriority {
    LOW = 'LOW',
    MEDIUM = 'MEDIUM',
    HIGH = 'HIGH',
    URGENT = 'URGENT',
}

export enum ProjectStatus {
    ACTIVE = 'ACTIVE',
    IN_PROGRESS = 'IN_PROGRESS',
    COMPLETED = 'COMPLETED',
    ON_HOLD = 'ON_HOLD',
}

export interface User {
    _id: string;
    username: string;
    email: string;
    role: UserRole;
}

export interface ProjectMember {
    user: User;
    role: ProjectRole;
    joinedAt: string;
}

export interface Project {
    _id: string;
    projectName: string;
    slug: string;
    description: string;
    projectImage?: string;
    techStack: string[];
    githubUrl?: string;
    liveUrl?: string;
    status: ProjectStatus;
    owner: User;
    members: ProjectMember[];
    createdAt: string;
    updatedAt: string;
}

export interface Task {
    _id: string;
    title: string;
    description: string;
    dueDate: string;
    priority: TaskPriority;
    status: TaskStatus;
    project: string;
    assignedTo: User;
    assignedBy: User;
    tags: string[];
    attachments: string[];
    createdAt: string;
    updatedAt: string;
}
