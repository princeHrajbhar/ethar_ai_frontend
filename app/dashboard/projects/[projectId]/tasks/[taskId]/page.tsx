'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Trash2, Calendar, User, Flag } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';

export default function TaskDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);

    const { data: task, isLoading } = useQuery({
        queryKey: ['task', params.taskId],
        queryFn: async () => {
            const response = await api.get(`/tasks/${params.taskId}`);
            return response.data.data;
        },
    });

    const deleteTask = useMutation({
        mutationFn: async () => {
            await api.delete(`/tasks/${params.taskId}`);
        },
        onSuccess: () => {
            toast.success('Task deleted successfully');
            router.push(`/dashboard/projects/${params.projectId}`);
        },
        onError: () => {
            toast.error('Failed to delete task');
        },
    });

    const updateStatus = useMutation({
        mutationFn: async (status: string) => {
            await api.patch(`/tasks/${params.taskId}/status`, { status });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['task', params.taskId] });
            toast.success('Status updated');
        },
        onError: () => {
            toast.error('Failed to update status');
        },
    });

    if (isLoading || !task) {
        return (
            <div className="text-center py-20">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading task...</p>
            </div>
        );
    }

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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'COMPLETED':
                return 'bg-green-100 text-green-800';
            case 'IN_PROGRESS':
                return 'bg-blue-100 text-blue-800';
            case 'BLOCKED':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const canUpdateStatus = task.assignedTo?._id === user?._id;
    const canDelete = user?.role === 'ADMIN';

    return (
        <div>
            <div className="mb-6">
                <Link
                    href={`/dashboard/projects/${params.projectId}`}
                    className="inline-flex items-center text-sm text-gray-600 hover:text-blue-600 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Project
                </Link>
            </div>

            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-8 border border-gray-100">
                <div className="flex justify-between items-start mb-8">
                    <div className="flex-1">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent mb-4">
                            {task.title}
                        </h1>
                        <div className="flex gap-3 mb-4">
                            <span className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${getPriorityColor(task.priority)}`}>
                                {task.priority}
                            </span>
                            <span className={`px-4 py-1.5 rounded-lg text-sm font-semibold ${getStatusColor(task.status)}`}>
                                {task.status}
                            </span>
                        </div>
                    </div>
                    {canDelete && (
                        <button
                            onClick={() => {
                                if (confirm('Are you sure you want to delete this task?')) {
                                    deleteTask.mutate();
                                }
                            }}
                            className="px-4 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-all"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    )}
                </div>

                <div className="mb-8 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                    <h2 className="text-lg font-bold mb-3 text-gray-900">Description</h2>
                    <p className="text-gray-700 leading-relaxed">{task.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                            <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 font-medium">Assigned To</p>
                            <p className="font-bold text-gray-900">{task.assignedTo?.username}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                            <User className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 font-medium">Assigned By</p>
                            <p className="font-bold text-gray-900">{task.assignedBy?.username}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Calendar className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 font-medium">Due Date</p>
                            <p className="font-bold text-gray-900">{new Date(task.dueDate).toLocaleDateString()}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Flag className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <p className="text-sm text-gray-600 font-medium">Priority</p>
                            <p className="font-bold text-gray-900">{task.priority}</p>
                        </div>
                    </div>
                </div>

                {task.tags && task.tags.length > 0 && (
                    <div className="mb-8">
                        <h2 className="text-lg font-bold mb-3 text-gray-900">Tags</h2>
                        <div className="flex flex-wrap gap-2">
                            {task.tags.map((tag: string) => (
                                <span
                                    key={tag}
                                    className="px-4 py-2 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-lg text-sm font-medium border border-gray-300"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {canUpdateStatus && (
                    <div className="border-t pt-8">
                        <h2 className="text-lg font-bold mb-4 text-gray-900">Update Status</h2>
                        <div className="flex gap-3 flex-wrap">
                            <button
                                onClick={() => updateStatus.mutate('TODO')}
                                className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-xl text-sm font-semibold transition-all transform hover:scale-105"
                            >
                                To Do
                            </button>
                            <button
                                onClick={() => updateStatus.mutate('IN_PROGRESS')}
                                className="px-5 py-2.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-xl text-sm font-semibold transition-all transform hover:scale-105"
                            >
                                In Progress
                            </button>
                            <button
                                onClick={() => updateStatus.mutate('COMPLETED')}
                                className="px-5 py-2.5 bg-green-100 hover:bg-green-200 text-green-800 rounded-xl text-sm font-semibold transition-all transform hover:scale-105"
                            >
                                Completed
                            </button>
                            <button
                                onClick={() => updateStatus.mutate('BLOCKED')}
                                className="px-5 py-2.5 bg-red-100 hover:bg-red-200 text-red-800 rounded-xl text-sm font-semibold transition-all transform hover:scale-105"
                            >
                                Blocked
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
