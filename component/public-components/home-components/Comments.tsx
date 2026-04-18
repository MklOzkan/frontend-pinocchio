import React, { useEffect, useMemo, useState } from 'react';
import { useComments } from '@/hooks/useComments';
import { useRouter } from 'next/navigation';
import 'keen-slider/keen-slider.min.css';
import { useKeenSlider } from 'keen-slider/react';
import CommentCard from '@/component/ui/cards/CommentCard';
import { useQuery } from '@tanstack/react-query';
import { commentService } from '@/services/commentsService';
import { Comment } from '@/types/comment-types';

export default function Comments() {
    const router = useRouter();
    const [preview, setPreview] = useState(1);
    const [spacing, setSpacing] = useState(16);
    const [commentsLength, setCommentsLength] = useState(0)

    const {data: comments} = useQuery<Comment[], Error>({
            queryKey: ['comments'],
            queryFn: () => commentService.getAllComments(),
            
        });

    const items = useMemo(
        () => (Array.isArray(comments) ? comments : []),
        [comments]
    );

    useEffect(() => {
        setCommentsLength(items?.length || 0);
    }, [items]);

    useEffect(() => {
        // cap preview to the number of available categories (max 6)
        const pv = Math.min(commentsLength || 0, 3);
        setPreview(pv || 1);

        // adjust spacing for small sets so cards don't look too sparse
        if (pv <= 3) {
            setSpacing(46);
        } else {
            setSpacing(16);
        }
    }, [commentsLength]);

    const [sliderRef, instanceRef] = useKeenSlider({
        slides: { perView: Math.min(1.2, preview), spacing },
        breakpoints: {
            '(min-width: 900px)': {
                slides: { perView: Math.min(2, preview), spacing }
            },
            '(min-width: 1350px)': { slides: { perView: preview, spacing } }
        }
    });

    if (items.length === 0) {
        return (
            <section className="w-full px-4 py-6">
                <h2 className="text-2xl font-bold text-light-brown mb-4">
                    Unsere Gäste lieben Pinocchio
                </h2>
                <div className="bg-white rounded-lg shadow-sm p-6 min-h-[220px] flex items-center justify-center">
                    <span className="text-gray-500">No Comments Yet</span>
                </div>
            </section>
        );
    }

    return (
        <section className="flex flex-col w-full px-4 py-6 h-full gap-5">
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-light-brown flex items-center">
                    <span className="border-l-4 border-light-brown mr-4 h-6"></span>
                    Unsere Gäste lieben Pinocchio
                </h2>
            </div>

            <div ref={sliderRef} className="keen-slider">
                {items.map((p) => (
                    <div className="keen-slider__slide" key={p.id}>
                        <CommentCard comment={p} />
                    </div>
                ))}
            </div>
        </section>
    );
}
