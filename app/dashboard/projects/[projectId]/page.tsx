'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users, Plus, Trash2, CheckCircle, Clock, AlertCircle, FolderKanban } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Task, TaskStatus } from '@/lib/types';
import { useAuthStore } from '@/store/authStore';

export default function ProjectDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);
    const [showCreateTask, setShowCreateTask] = useState(false);

    const { data: project, isLoading } = useQuery({
        queryKey: ['project', params.projectId],
        queryFn: async () => {
            const response = await api.get(`/projects/${params.projectId}`);
            return response.data.data;
        },
    });

    const { data: tasks } = useQuery({
        queryKey: ['tasks', params.projectId],
        queryFn: async () => {
            const response = await api.get(`/tasks/project/${params.projectId}`);
            return response.data.data;
        },
    });

    const { data: members } = useQuery({
        queryKey: ['members', params.projectId],
        queryFn: async () => {
            const response = await api.get(`/projects/${params.projectId}/members`);
            return response.data.data;
        },
    });

    const deleteProject = useMutation({
        mutationFn: async () => {
            await api.delete(`/projects/${params.projectId}`);
        },
        onSuccess: () => {
            toast.success('Project deleted successfully');
            router.push('/dashboard/projects');
        },
        onError: () => {
            toast.error('Failed to delete project');
        },
    });

    const updateTaskStatus = useMutation({
        mutationFn: async ({ taskId, status }: { taskId: string; status: TaskStatus }) => {
            await api.patch(`/tasks/${taskId}/status`, { status });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['tasks', params.projectId] });
            toast.success('Task status updated');
        },
        onError: () => {
            toast.error('Failed to update task status');
        },
    });

    const isProjectAdmin = members?.some(
        (m: any) => m.user._id === user?._id && m.role === 'PROJECT_ADMIN'
    ) || user?.role === 'ADMIN';

    if (isLoading || !project) {
        return (
            <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading project...</p>
            </div>
        );
    }

    const getStatusIcon = (status: TaskStatus) => {
        switch (status) {
            case 'COMPLETED':
                return <CheckCircle className="w-5 h-5 text-green-600" />;
            case 'IN_PROGRESS':
                return <Clock className="w-5 h-5 text-blue-600" />;
            case 'BLOCKED':
                return <AlertCircle className="w-5 h-5 text-red-600" />;
            default:
                return <Clock className="w-5 h-5 text-gray-400" />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'URGENT':
                return 'bg-red-100 text-red-800';
            case 'HIGH':
                return 'bg-orange-100 text-orange-800';
            case 'MEDIUM':
                return 'bg-yellow-100 text-yellow-800';
            default:
                return 'bg-green-100 text-green-800';
        }
    };

    return (
        <div>
            <div className="mb-6">
                <Link
                    href="/dashboard/projects"
                    className="inline-flex items-center text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Projects
                </Link>
            </div>

            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-8 mb-6 border border-gray-100">
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-3">
                            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                                <FolderKanban className="w-7 h-7 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                                    {project.projectName}
                                </h1>
                                <span className="inline-block px-3 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full mt-1">
                                    {project.status}
                                </span>
                            </div>
                        </div>
                        <p className="text-gray-600 mb-4 leading-relaxed">{project.description}</p>
                        <div className="flex flex-wrap gap-2 mb-4">
                            {project.techStack?.map((tech: string) => (
                                <span
                                    key={tech}
                                    className="px-3 py-1.5 text-sm font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-lg border border-blue-100"
                                >
                                    {tech}
                                </span>
                            ))}
                        </div>
                        <div className="flex gap-6 text-sm text-gray-600">
                            <div className="flex items-center space-x-2">
                                <Users className="w-4 h-4" />
                                <span>Owner: <span className="font-semibold text-gray-900">{project.owner?.username}</span></span>
                            </div>
                        </div>
                    </div>
                    {isProjectAdmin && (
                        <button
                            onClick={() => {
                                if (confirm('Are you sure you want to delete this project?')) {
                                    deleteProject.mutate();
                                }
                            }}
                            className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-6 border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Tasks</h2>
                            {isProjectAdmin && (
                                <Link
                                    href={`/dashboard/projects/${params.projectId}/tasks/create`}
                                    className="inline-flex items-center px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    New Task
                                </Link>
                            )}
                        </div>

                        <div className="space-y-4">
                            {tasks?.map((task: Task) => (
                                <div
                                    key={task._id}
                                    className="border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-blue-200 transition-all bg-gradient-to-r from-white to-gray-50"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                {getStatusIcon(task.status)}
                                                <Link
                                                    href={`/dashboard/projects/${params.projectId}/tasks/${task._id}`}
                                                    className="text-lg font-bold hover:text-blue-600 transition-colors"
                                                >
                                                    {task.title}
                                                </Link>
                                            </div>
                                            <p className="text-sm text-gray-600 mb-3">{task.description}</p>
                                            <div className="flex items-center gap-4 text-sm flex-wrap">
                                                <span className={`px-3 py-1 rounded-lg font-medium ${getPriorityColor(task.priority)}`}>
                                                    {task.priority}
                                                </span>
                                                <span className="text-gray-600 flex items-center">
                                                    <Users className="w-4 h-4 mr-1" />
                                                    {task.assignedTo?.username}
                                                </span>
                                                <span className="text-gray-600 flex items-center">
                                                    <Clock className="w-4 h-4 mr-1" />
                                                    {new Date(task.dueDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                        {task.assignedTo?._id === user?._id && (
                                            <select
                                                value={task.status}
                                                onChange={(e) =>
                                                    updateTaskStatus.mutate({
                                                        taskId: task._id,
                                                        status: e.target.value as TaskStatus,
                                                    })
                                                }
                                                className="ml-4 px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white hover:border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                            >
                                                <option value="TODO">To Do</option>
                                                <option value="IN_PROGRESS">In Progress</option>
                                                <option value="COMPLETED">Completed</option>
                                                <option value="BLOCKED">Blocked</option>
                                            </select>
                                        )}
                                    </div>
                                </div>
                            ))}

                            {tasks?.length === 0 && (
                                <div className="text-center py-12 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border-2 border-dashed border-gray-300">
                                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle className="w-8 h-8 text-blue-600" />
                                    </div>
                                    <p className="text-gray-600 font-medium">No tasks yet. Create your first task!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-1">
                    <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-6 border border-gray-100">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">Team</h2>
                            {isProjectAdmin && (
                                <Link
                                    href={`/dashboard/projects/${params.projectId}/members`}
                                    className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline"
                                >
                                    Manage
                                </Link>
                            )}
                        </div>
                        <div className="space-y-4">
                            {members?.map((member: any) => (
                                <div key={member.user._id} className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-100">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-semibold">
                                            {member.user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-gray-900">{member.user.username}</p>
                                            <p className="text-xs text-gray-500">{member.user.email}</p>
                                        </div>
                                    </div>
                                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                                        {member.role.replace('PROJECT_', '')}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
