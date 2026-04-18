# Global Loading System

Bu sistem, uygulamanız genelinde tek bir loading göstergesi kullanmanızı sağlar. Her component'te ayrı loading state'i yönetmek yerine, global bir provider kullanır.

## Kullanım Örnekleri

### 1. Basit Kullanım - Component'te

```tsx
'use client';

import { useLoading } from '@/contexts/LoadingContext';
import { useEffect } from 'react';

export default function MyComponent() {
    const { setGlobalLoading } = useLoading();

    useEffect(() => {
        // Data yüklenirken loading göster
        const fetchData = async () => {
            setGlobalLoading(true);
            try {
                await fetch('/api/data');
            } finally {
                setGlobalLoading(false);
            }
        };
        fetchData();
    }, [setGlobalLoading]);

    return <div>My Component</div>;
}
```

### 2. React Query ile Kullanım

```tsx
'use client';

import { useQuery } from '@tanstack/react-query';
import { useLoading } from '@/contexts/LoadingContext';
import { useEffect } from 'react';

export default function MyComponent() {
    const { setGlobalLoading } = useLoading();

    const { data, isLoading } = useQuery({
        queryKey: ['myData'],
        queryFn: fetchMyData
    });

    // Query loading state'ini global loading'e bağla
    useEffect(() => {
        setGloabalLoading(isLoading);
    }, [isLoading, setGlobalLoading]);

    return <div>{data?.name}</div>;
}
```

### 3. Router ile Kullanım (Otomatik Loading)

```tsx
'use client';

// useRouter yerine useRouterWithLoading kullanın
import { useRouter } from '@/hooks/useRouterWithLoading';

export default function MyComponent() {
    const router = useRouter();

    const handleNavigate = () => {
        // Bu otomatik olarak loading gösterir
        router.push('/another-page');
    };

    return <button onClick={handleNavigate}>Go to Page</button>;
}
```

### 4. Manuel Kontrol

```tsx
'use client';

import { useLoading } from '@/contexts/LoadingContext';

export default function MyComponent() {
    const { showLoading, hideLoading } = useLoading();

    const handleSubmit = async () => {
        showLoading();
        try {
            await submitForm();
        } finally {
            hideLoading();
        }
    };

    return <button onClick={handleSubmit}>Submit</button>;
}
```

## Mevcut Component'leri Güncelleme

### ÖNCE (Her component'te ayrı loading):

```tsx
export default function MyPage() {
    const [loading, setGlobalLoading] = useState(false);

    if (loading) return <Loading />;

    return <div>Content</div>;
}
```

### SONRA (Global loading):

```tsx
export default function MyPage() {
    const { setGlobalLoading } = useLoading();

    useEffect(() => {
        setGlobalLoading(isDataLoading);
    }, [isDataLoading, setGlobalLoading]);

    return <div>Content</div>;
}
```

## Özellikler

✅ **Tek Loading Overlay**: Tüm uygulama için tek bir loading göstergesi  
✅ **Otomatik Sayfa Geçişleri**: Router ile otomatik loading  
✅ **Birden Fazla İstek**: Aynı anda birden fazla loading isteği yönetimi  
✅ **Kolay Entegrasyon**: Mevcut kodlara kolayca entegre edilir  
✅ **TypeScript Desteği**: Full type safety

## API

### `useLoading()` Hook

-   `isLoading: boolean` - Loading durumu
-   `showLoading()` - Loading'i göster
-   `hideLoading()` - Loading'i gizle
-   `setGlobalLoading(boolean)` - Loading'i set et

### `useRouter()` Hook (from useRouterWithLoading)

Next.js'in `useRouter`'ının drop-in replacement'ı. Otomatik loading ekler.

## Notlar

-   Loading overlay'i `z-index: 9999` ile gösterilir
-   Birden fazla `showLoading()` çağrısı counter ile yönetilir
-   `hideLoading()` her `showLoading()` için çağrılmalıdır
-   Otomatik sayfa geçişlerinde NavigationLoader devreye girer
