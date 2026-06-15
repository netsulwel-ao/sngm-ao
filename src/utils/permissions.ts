/**
 * Utilitário de verificação de permissões para o frontend
 */

/**
 * Verifica se o usuário é Administrador Nacional
 */
export function isAdminNacional(perfil?: string): boolean {
  return perfil === 'Administrador Nacional' || perfil === 'admin_nacional';
}

/**
 * Verifica se o usuário pode criar/editar (Admin Nacional, Admin Local ou Recepcionista)
 */
export function canManageRecords(perfil?: string): boolean {
  if (isAdminNacional(perfil)) return true;
  return perfil === 'Administrador Local' || perfil === 'Recepcionista';
}

/**
 * Verifica se o usuário pode deletar (Admin Nacional ou Admin Local)
 */
export function canDeleteRecords(perfil?: string): boolean {
  if (isAdminNacional(perfil)) return true;
  return perfil === 'Administrador Local';
}

/**
 * Verifica se o usuário pode alocar/mover (Admin Nacional, Admin Local, Recepcionista ou Técnico)
 */
export function canAllocate(perfil?: string): boolean {
  if (isAdminNacional(perfil)) return true;
  return perfil === 'Administrador Local' || perfil === 'Recepcionista' || perfil === 'Técnico de Morgue';
}

/**
 * Verifica se o usuário tem uma permissão específica
 */
export function hasPermission(userPermissions: string[], required: string, perfil?: string): boolean {
  // ⭐ ADMIN NACIONAL TEM ACESSO TOTAL
  if (isAdminNacional(perfil)) {
    return true;
  }

  if (!userPermissions || userPermissions.length === 0) {
    return false;
  }

  // SuperAdmin ou permissão total
  if (userPermissions.includes('*') || userPermissions.includes('all')) {
    return true;
  }

  // Verifica permissão exata
  if (userPermissions.includes(required)) {
    return true;
  }

  // Verifica wildcards
  const [requiredModule, requiredAction] = required.split('.');
  
  // Wildcard no módulo (ex: cadaveres.*)
  if (userPermissions.includes(`${requiredModule}.*`)) {
    return true;
  }

  // Wildcard na ação (ex: *.listar)
  if (requiredAction && userPermissions.includes(`*.${requiredAction}`)) {
    return true;
  }

  return false;
}

/**
 * Verifica se o usuário tem pelo menos uma das permissões
 */
export function hasAnyPermission(userPermissions: string[], required: string[], perfil?: string): boolean {
  // ⭐ ADMIN NACIONAL TEM ACESSO TOTAL
  if (isAdminNacional(perfil)) {
    return true;
  }
  
  return required.some(perm => hasPermission(userPermissions, perm, perfil));
}

/**
 * Verifica se o usuário tem todas as permissões
 */
export function hasAllPermissions(userPermissions: string[], required: string[], perfil?: string): boolean {
  // ⭐ ADMIN NACIONAL TEM ACESSO TOTAL
  if (isAdminNacional(perfil)) {
    return true;
  }
  
  return required.every(perm => hasPermission(userPermissions, perm, perfil));
}

/**
 * Filtra uma lista baseado nas permissões do usuário
 */
export function filterByPermissions<T>(
  items: T[],
  userPermissions: string[],
  getRequiredPermission: (item: T) => string,
  perfil?: string
): T[] {
  // ⭐ ADMIN NACIONAL TEM ACESSO TOTAL
  if (isAdminNacional(perfil)) {
    return items;
  }
  
  return items.filter(item => hasPermission(userPermissions, getRequiredPermission(item), perfil));
}
