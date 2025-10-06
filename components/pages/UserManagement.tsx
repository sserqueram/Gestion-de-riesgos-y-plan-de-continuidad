import React, { useState } from 'react';
import { MOCK_USERS } from '../../constants';
import { Role, User } from '../../types';
import UserFormModal from '../user/UserFormModal';
import ConfirmationModal from '../common/ConfirmationModal';
import { useAuth } from '../../hooks/useAuth';

const UserManagement: React.FC = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>(MOCK_USERS);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const handleEditClick = (user: User) => {
        setEditingUser(user);
        setIsEditModalOpen(true);
    };
    
    const handleDeleteClick = (user: User) => {
        setUserToDelete(user);
        setIsConfirmModalOpen(true);
    };

    const handleSaveUser = (updatedUser: User) => {
        setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
        setIsEditModalOpen(false);
        setEditingUser(null);
    };
    
    const handleConfirmDelete = () => {
        if (userToDelete) {
            setUsers(prevUsers => prevUsers.filter(u => u.id !== userToDelete.id));
            setIsConfirmModalOpen(false);
            setUserToDelete(null);
        }
    };

    const handleCloseModal = () => {
        setIsEditModalOpen(false);
        setEditingUser(null);
        setIsConfirmModalOpen(false);
        setUserToDelete(null);
    };

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Gestión de Usuarios</h1>

            <div className="overflow-x-auto bg-white dark:bg-slate-950 p-4 rounded-xl shadow-md">
                <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                    <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-800 dark:text-slate-300">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre</th>
                            <th scope="col" className="px-6 py-3">Correo Electrónico</th>
                            <th scope="col" className="px-6 py-3">Cargo</th>
                            <th scope="col" className="px-6 py-3">Rol</th>
                            <th scope="col" className="px-6 py-3 text-right">
                                Acciones
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id} className="bg-white dark:bg-slate-950 border-b dark:border-slate-800">
                                <td className="px-6 py-4 font-medium text-slate-900 dark:text-white whitespace-nowrap">{user.name}</td>
                                <td className="px-6 py-4">{user.email}</td>
                                <td className="px-6 py-4">{user.position}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                        user.role === Role.Admin 
                                        ? 'bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
                                        : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300'
                                    }`}>
                                        {user.role}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right space-x-4">
                                    <button onClick={() => handleEditClick(user)} className="font-medium text-blue-600 dark:text-blue-500 hover:underline">Editar</button>
                                    <button 
                                      onClick={() => handleDeleteClick(user)} 
                                      className="font-medium text-red-600 dark:text-red-500 hover:underline disabled:opacity-50 disabled:cursor-not-allowed"
                                      disabled={currentUser?.id === user.id}
                                    >
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isEditModalOpen && <UserFormModal user={editingUser} onSave={handleSaveUser} onClose={handleCloseModal} />}
            
            {isConfirmModalOpen && userToDelete && (
                <ConfirmationModal
                    isOpen={isConfirmModalOpen}
                    onClose={handleCloseModal}
                    onConfirm={handleConfirmDelete}
                    title="Confirmar Eliminación de Usuario"
                    message={
                        <>
                            ¿Estás seguro de que quieres eliminar al usuario <strong>{userToDelete.name}</strong>?
                            <br />
                            Esta acción no se puede deshacer.
                        </>
                    }
                />
            )}
        </div>
    );
};

export default UserManagement;
