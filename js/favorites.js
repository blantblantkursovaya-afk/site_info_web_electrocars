// Избранное: до 5 стран в localStorage (с защитой от недоступного хранилища).
const KEY = 'ev-favorites';
export const MAX_FAVORITES = 5;

export function getFavorites() {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch (error) {
    return [];
  }
}

function save(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch (error) {
    return false;
  }
}

export function isFavorite(name) {
  return getFavorites().includes(name);
}

// Вернёт { ok, favorite, message }.
export function toggleFavorite(name) {
  const list = getFavorites();
  if (list.includes(name)) {
    const saved = save(list.filter((item) => item !== name));
    return { ok: saved, favorite: !saved, message: saved ? 'Страна удалена из избранного.' : 'Не удалось сохранить изменения.' };
  }
  if (list.length >= MAX_FAVORITES) {
    return { ok: false, favorite: false, message: `В избранном может быть не больше ${MAX_FAVORITES} стран.` };
  }
  const saved = save([...list, name]);
  return { ok: saved, favorite: saved, message: saved ? 'Страна добавлена в избранное.' : 'Не удалось сохранить изменения.' };
}
