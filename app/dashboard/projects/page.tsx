'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/axios';
import { Project } from '@/lib/types';
import Link from 'next/link';
import { FolderKanban, Plus, Search } from 'lucide-react';
import { useState } from 'react';

export default function ProjectsPage() {
    const [search, setSearch] = useState('');

    const { data, isLoading } = useQuery({
        queryKey: ['projects', search],
        queryFn: async () => {
            const response = await api.get(`/projects?search=${search}`);
            return response.data.data;
        },
    });

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                        All Projects
                    </h1>
                    <p className="text-gray-600 mt-1">Manage and explore all your projects</p>
                </div>
                <Link
                    href="/dashboard/projects/create"
                    className="inline-flex items-center px-5 py-2.5 text-sm font-medium rounded-xl text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                >
                    <Plus className="w-4 h-4 mr-2" />
                    New Project
                </Link>
            </div>

            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search projects by name or tech stack..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm transition-all"
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="text-center py-20">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
                    <p className="mt-4 text-gray-600">Loading projects...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {data?.projects?.map((project: Project) => (
                        <Link
                            key={project._id}
                            href={`/dashboard/projects/${project._id}`}
                            className="group bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-200 transform hover:-translate-y-1"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow">
                                        <FolderKanban className="w-6 h-6 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                                            {project.projectName}
                                        </h3>
                                        <span className="inline-block px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
                                            {project.status}
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">
                                {project.description}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {project.techStack?.slice(0, 3).map((tech) => (
                                    <span
                                        key={tech}
                                        className="px-3 py-1 text-xs font-medium bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 rounded-lg border border-blue-100"
                                    >
                                        {tech}
                                    </span>
                                ))}
                                {project.techStack?.length > 3 && (
                                    <span className="px-3 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-lg">
                                        +{project.techStack.length - 3}
                                    </span>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            )}

            {!isLoading && data?.projects?.length === 0 && (
                <div className="text-center py-20 bg-white/50 backdrop-blur-sm rounded-2xl border-2 border-dashed border-gray-300">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <FolderKanban className="w-10 h-10 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No projects found</h3>
                    <p className="text-gray-600">Try adjusting your search or create a new project</p>
                </div>
            )}
        </div>
    );
}
