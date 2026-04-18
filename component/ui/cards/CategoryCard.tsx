import Image, { StaticImageData } from 'next/image';
import React from 'react';
import { FaArrowRightLong } from 'react-icons/fa6';
import { useRouter } from '@/hooks/useRouterWithLoading';

interface CategoryCardProps {
    t: (key: string) => string;
    id: number;
    title: string;
    image: string;
}

export default function CategoryCard({ t, id, title, image }: CategoryCardProps) {
    const router = useRouter();
    const handleClick = () => {
        router.push(`/service/categories/${id}`);
    };
  return (
      <div className="flex flex-col rounded-2xl shadow-md overflow-hidden bg-white w-full h-[240px]">
          <div className="relative w-full h-[120px]">
              <Image
                  src={image}
                  alt={title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 25vw"
              />
          </div>
          <div className="flex flex-col items-center justify-center bg-burlywood flex-1 py-4">
              <button
                  className="flex flex-col items-center rounded-2xl cursor-pointer border-1 border-light-brown p-2 text-white hover:border-1 hover:border-white hover:bg-white hover:text-light-brown transition-colors"
                  onClick={handleClick}
              >
                  <span className="text-lg font-semibold ">{title}</span>
                  <span className="mt-2 text-2xl">
                      <FaArrowRightLong />
                  </span>
              </button>
          </div>
      </div>
  );
}
