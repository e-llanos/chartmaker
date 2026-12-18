import { LuSearch } from 'react-icons/lu';

interface SearchBarProps {
    defaultValue?: string;
    placeholder: string;
    /** Parámetros que se conservan al buscar (pestaña, orden…). */
    keep?: Record<string, string>;
    /** Ruta a la que se envía la búsqueda: la de la vista actual. */
    action?: string;
    variant?: 'pill' | 'compact';
}

export default function SearchBar({
    defaultValue = '',
    placeholder,
    keep = {},
    action = '/songs',
    variant = 'pill',
}: SearchBarProps) {
    return (
        <form className={`search-bar is-${variant}`} action={action} method="get" role="search">
            {Object.entries(keep).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
            ))}
            <input
                type="search"
                name="q"
                defaultValue={defaultValue}
                placeholder={placeholder}
                aria-label={placeholder}
                autoComplete="off"
                maxLength={100}
            />
            <button type="submit" aria-label="Buscar">
                <LuSearch size={variant === 'pill' ? 24 : 18} aria-hidden="true" />
            </button>
        </form>
    );
}