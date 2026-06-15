import { useAuthStore } from '../store/authStore';
import { hasPermission, hasAnyPermission, hasAllPermissions, isAdminNacional } from '../utils/permissions';

/**
 * Hook para verificar permissões do usuário autenticado
 */
export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const permissions = user?.permissoes || [];
  const perfil = user?.perfil;

  // ⭐ ADMIN NACIONAL TEM ACESSO TOTAL
  const isAdmin = isAdminNacional(perfil);

  return {
    /**
     * Verifica se tem uma permissão específica
     */
    can: (permission: string) => hasPermission(permissions, permission, perfil),

    /**
     * Verifica se tem pelo menos uma das permissões
     */
    canAny: (perms: string[]) => hasAnyPermission(permissions, perms, perfil),

    /**
     * Verifica se tem todas as permissões
     */
    canAll: (perms: string[]) => hasAllPermissions(permissions, perms, perfil),

    /**
     * Lista de permissões do usuário
     */
    permissions,

    /**
     * Verifica se tem permissão total
     */
    hasFullAccess: isAdmin || permissions.includes('*') || permissions.includes('all'),

    /**
     * Verifica se é Admin Nacional
     */
    isAdminNacional: isAdmin,
  };
}
