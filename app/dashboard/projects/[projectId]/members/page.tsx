'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, UserPlus, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function MembersPage() {
    const params = useParams();
    const queryClient = useQueryClient();
    const [showAddMember, setShowAddMember] = useState(false);
    const [selectedUser, setSelectedUser] = useState('');
    const [selectedRole, setSelectedRole] = useState('PROJECT_MEMBER');

    const { data: members } = useQuery({
        queryKey: ['members', params.projectId],
        queryFn: async () => {
            const response = await api.get(`/projects/${params.projectId}/members`);
            return response.data.data;
        },
    });

    const { data: allUsers } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const response = await api.get('/users');
            return response.data.data;
        },
    });

    const { data: project } = useQuery({
        queryKey: ['project', params.projectId],
        queryFn: async () => {
            const response = await api.get(`/projects/${params.projectId}`);
            return response.data.data;
        },
    });

    const addMember = useMutation({
        mutationFn: async () => {
            await api.post(`/projects/${params.projectId}/members`, {
                userId: selectedUser,
                role: selectedRole,
            });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members', params.projectId] });
            toast.success('Member added successfully');
            setShowAddMember(false);
            setSelectedUser('');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to add member');
        },
    });

    const removeMember = useMutation({
        mutationFn: async (memberId: string) => {
            await api.delete(`/projects/${params.projectId}/members/${memberId}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members', params.projectId] });
            toast.success('Member removed successfully');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to remove member');
        },
    });

    const updateRole = useMutation({
        mutationFn: async ({ memberId, role }: { memberId: string; role: string }) => {
            await api.patch(`/projects/${params.projectId}/members/${memberId}/role`, { role });
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['members', params.projectId] });
            toast.success('Role updated successfully');
        },
        onError: () => {
            toast.error('Failed to update role');
        },
    });

    const availableUsers = allUsers?.filter(
        (user: any) => !members?.some((m: any) => m.user._id === user._id)
    );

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
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                            Team Members
                        </h1>
                        <p className="text-gray-600 mt-2">Manage project team and roles</p>
                    </div>
                    <button
                        onClick={() => setShowAddMember(!showAddMember)}
                        className="inline-flex items-center px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-xl shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                    >
                        <UserPlus className="w-4 h-4 mr-2" />
                        Add Member
                    </button>
                </div>

                {showAddMember && (
                    <div className="mb-8 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                        <h3 className="font-bold text-lg mb-4 text-gray-900">Add New Member</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <select
                                value={selectedUser}
                                onChange={(e) => setSelectedUser(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            >
                                <option value="">Select User</option>
                                {availableUsers?.map((user: any) => (
                                    <option key={user._id} value={user._id}>
                                        {user.username} ({user.email})
                                    </option>
                                ))}
                            </select>
                            <select
                                value={selectedRole}
                                onChange={(e) => setSelectedRole(e.target.value)}
                                className="px-4 py-3 border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            >
                                <option value="PROJECT_MEMBER">Project Member</option>
                                <option value="PROJECT_ADMIN">Project Admin</option>
                            </select>
                            <button
                                onClick={() => addMember.mutate()}
                                disabled={!selectedUser}
                                className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                )}

                <div className="space-y-4">
                    {members?.map((member: any) => (
                        <div
                            key={member.user._id}
                            className="flex items-center justify-between p-5 border border-gray-200 rounded-xl hover:shadow-lg hover:border-blue-200 transition-all bg-gradient-to-r from-white to-gray-50"
                        >
                            <div className="flex-1 flex items-center space-x-4">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                                    {member.user.username.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-bold text-gray-900">{member.user.username}</p>
                                    <p className="text-sm text-gray-600">{member.user.email}</p>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Joined: {new Date(member.joinedAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <select
                                    value={member.role}
                                    onChange={(e) =>
                                        updateRole.mutate({
                                            memberId: member.user._id,
                                            role: e.target.value,
                                        })
                                    }
                                    className="px-4 py-2 border border-gray-300 rounded-xl text-sm bg-white hover:border-blue-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                    disabled={project?.owner?._id === member.user._id}
                                >
                                    <option value="PROJECT_MEMBER">Project Member</option>
                                    <option value="PROJECT_ADMIN">Project Admin</option>
                                </select>
                                {project?.owner?._id !== member.user._id && (
                                    <button
                                        onClick={() => {
                                            if (confirm('Are you sure you want to remove this member?')) {
                                                removeMember.mutate(member.user._id);
                                            }
                                        }}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-all"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                )}
                                {project?.owner?._id === member.user._id && (
                                    <span className="text-xs px-3 py-1.5 bg-yellow-100 text-yellow-800 rounded-full font-semibold">
                                        Owner
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
