import React from 'react';
import { Comment } from '@/types/comment-types';

// Minimal local shape for a comment. We avoid `any` and keep fields optional so
// the component is defensive about incoming data.

import { BsStarFill, BsStar } from 'react-icons/bs';
import { IoIosStarOutline, IoIosStar } from 'react-icons/io';

type Props = {
    comment: Comment;
};

function getInitials(name?: string) {
    if (!name) return 'G';
    return name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();
}

export default function CommentCard({ comment }: Props) {
    const author =
        comment.customerName + ' ' + getInitials(String(comment.customerLastName)) + '.';
    const location = comment.city ?? '';
    const rating = Number(comment.rating ?? 0);
    const content = comment.content ?? '';
    const createdDate = comment.createdAt ?? '';

    return (
        <section
            role="article"
            aria-label={`Guest comment by ${author}${
                location ? ` from ${location}` : ''
            }`}
            className="w-full h-full bg-white rounded-xl border border-burnt-umber shadow-lg shadow-burnt-umber px-6 p-4 flex flex-col gap-3 justify-between"
        >
            <header className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="flex items-center">
                        <span className="text-lg font-semibold text-[#7B2D26]">
                            {author} {' aus '}{' '}
                            <span className=''>{location}</span>
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-1" aria-hidden>
                    {Array.from({ length: 5 }).map((_, i) =>
                        i < rating ? (
                            <IoIosStar
                                size={30}
                                key={i}
                                className="text-[#D3A66D] w-7 h-7"
                            />
                        ) : (
                            <IoIosStarOutline
                                size={30}
                                key={i}
                                className="text-gray-300 w-5 h-5"
                            />
                        )
                    )}
                </div>
            </header>

            <blockquote className="text-[#7B2D26] italic text-base leading-15">
                “{content}”
            </blockquote>

            <footer className="mx-auto flex justify-center shadow-md shadow-burnt-umber p-2 px-4 rounded-lg w-full">
                {/* optional metadata: date, helpful buttons etc. Keep small and unobtrusive */}
                
                    <time className="text-xs text-black">
                        {createdDate}
                    </time>
            </footer>
        </section>
    );
}
