/* ==========================================================================
   Rick and Morty System - Module 1: Authentication (Auth)
   Handles Login, Registration, Password Recovery & Local Storage Session
   ========================================================================== */

const AuthModule = (() => {
  const USERS_KEY = 'rm_system_users';
  const ACTIVE_USER_KEY = 'rm_system_active_user';

  // Seed default admin account if not present
  const initUsers = () => {
    const existing = localStorage.getItem(USERS_KEY);
    if (!existing) {
      const defaultUsers = [
        {
          id: 1,
          name: 'Estudiante UCAB',
          email: 'admin@rickandmorty.ucab',
          password: '123456',
          createdAt: new Date().toISOString()
        }
      ];
      localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    }
  };

  const getUsers = () => {
    initUsers();
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  };

  const saveUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const getCurrentUser = () => {
    const userJson = localStorage.getItem(ACTIVE_USER_KEY);
    return userJson ? JSON.parse(userJson) : null;
  };

  const login = (email, password) => {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const user = users.find(u => u.email.toLowerCase() === cleanEmail && u.password === password);
    if (user) {
      const sessionUser = { id: user.id, name: user.name, email: user.email };
      localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionUser));
      return { success: true, user: sessionUser };
    }
    return { success: false, message: 'Credenciales inválidas. Verifica tu correo y contraseña.' };
  };

  const register = (name, email, password) => {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();
    
    if (users.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, message: 'El correo electrónico ya está registrado.' };
    }

    const newUser = {
      id: Date.now(),
      name: name.trim(),
      email: cleanEmail,
      password: password,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    // Auto-login after registration
    const sessionUser = { id: newUser.id, name: newUser.name, email: newUser.email };
    localStorage.setItem(ACTIVE_USER_KEY, JSON.stringify(sessionUser));

    return { success: true, user: sessionUser };
  };

  const recoverPassword = (email, newPassword) => {
    const users = getUsers();
    const cleanEmail = email.trim().toLowerCase();
    const index = users.findIndex(u => u.email.toLowerCase() === cleanEmail);

    if (index === -1) {
      return { success: false, message: 'No existe ninguna cuenta asociada a este correo.' };
    }

    users[index].password = newPassword;
    saveUsers(users);
    return { success: true, message: 'Contraseña restablecida exitosamente. Ahora puedes iniciar sesión.' };
  };

  const logout = () => {
    localStorage.removeItem(ACTIVE_USER_KEY);
  };

  return {
    initUsers,
    getCurrentUser,
    login,
    register,
    recoverPassword,
    logout
  };
})();
