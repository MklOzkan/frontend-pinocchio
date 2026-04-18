import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import Home from '@/app/[locale]/(user)/service/page'; // adjust the import path based on your file structure

describe('Home page', () => {
    it('renders Hello World text', () => {
        render(<Home />);
        expect(screen.getByText('Hello World')).toBeInTheDocument();
    });
});
