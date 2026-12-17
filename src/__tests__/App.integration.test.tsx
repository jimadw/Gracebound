import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { clearApiCache } from '../services/cache';

describe('Gracebound App end-to-end UI flows (offline bundled data)', () => {
  beforeEach(() => {
    clearApiCache();
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    vi.stubGlobal('fetch', vi.fn(() => {
      throw new Error('App should not call fetch() when running from local bundles');
    }));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('loads real bundled window.FAN_API_DATA & window.APP_DATA with zero fetch calls across Wiki Search & Battle Advisor', async () => {
    expect(window.FAN_API_DATA?.weapons.length).toBeGreaterThan(200);
    expect(window.FAN_API_DATA?.bosses.length).toBeGreaterThan(80);
    expect(window.APP_DATA?.playstyles.length).toBeGreaterThanOrEqual(5);

    render(<App />);

    // 3 segmented mode tabs
    expect(screen.getByRole('tab', { name: /Wiki Search/i })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: /Battle Advisor/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Build Rater/i })).toBeInTheDocument();

    // Bundled Uchigatana renders immediately without any network fetch
    await waitFor(() => {
      expect(screen.getAllByText('Uchigatana').length).toBeGreaterThan(0);
    });

    // Zero fetch() calls, zero native <select> elements, zero debug cache text
    expect(globalThis.fetch).not.toHaveBeenCalled();
    expect(screen.queryByText(/Fan API Cache/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/instant cache hit/i)).not.toBeInTheDocument();
    expect(document.querySelectorAll('select').length).toBe(0);

    // Category filter pills present
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bosses' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Weapons' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Items' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Talismans' })).toBeInTheDocument();

    // Open in Battle Advisor transition
    fireEvent.click(screen.getByRole('button', { name: /Open in Battle Advisor/i }));
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /Battle Advisor/i })).toHaveAttribute('aria-selected', 'true');
    });

    // Custom dark dropdowns work with zero native <select>
    expect(document.querySelectorAll('select').length).toBe(0);
    const playstyleTrigger = screen.getByRole('combobox', { name: /Playstyle/i });
    fireEvent.click(playstyleTrigger);
    fireEvent.click(screen.getByRole('option', { name: /Cautious \/ Spacing/i }));
    expect(playstyleTrigger).toHaveTextContent(/Cautious \/ Spacing/i);

    // Verify Battle Advisor outputs & relative static map path
    expect(screen.getByText(/Optimal Stat Allocation/i)).toBeInTheDocument();
    expect(screen.getByText(/Combat Loop & Tactical Execution/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Boss Matchups/i })).toBeInTheDocument();
    const mapImg = screen.getByAltText(/Static cartographic map of The Lands Between/i);
    expect(mapImg).toHaveAttribute('src', './maps/lands-between-map.svg');

    // Change Rune Level preset to 150
    fireEvent.click(screen.getByRole('button', { name: '150' }));
    expect(screen.getByText('RL 150')).toBeInTheDocument();
  });

  it('evaluates Build Rater stats, detects flaws, and improves grade via Apply Suggested Fix', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Uchigatana').length).toBeGreaterThan(0);
    });
    fireEvent.click(screen.getByRole('tab', { name: /Build Rater/i }));

    expect(document.querySelectorAll('select').length).toBe(0);
    expect(screen.getByText(/Build Rater & Soft-Cap Optimizer/i)).toBeInTheDocument();
    expect(screen.getAllByText('Survivability').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Weapon Synergy').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Stat Efficiency').length).toBeGreaterThan(0);

    // Switch starting class via custom dropdown
    const classTrigger = screen.getByRole('combobox', { name: /Starting Class/i });
    fireEvent.click(classTrigger);
    fireEvent.click(screen.getByRole('option', { name: /Vagabond/i }));
    expect(classTrigger).toHaveTextContent(/Vagabond/i);

    // Lower Vigor to Vagabond minimum (15) and overcap Arcane to 90
    const vigorInput = screen.getByLabelText('Vigor level') as HTMLInputElement;
    fireEvent.change(vigorInput, { target: { value: '15' } });
    const arcaneInput = screen.getByLabelText('Arcane level') as HTMLInputElement;
    fireEvent.change(arcaneInput, { target: { value: '90' } });

    expect(screen.getByText(/Over Cap \(>80\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Increase Vigor from 15/i)).toBeInTheDocument();

    // Apply Suggested Fix
    fireEvent.click(screen.getByRole('button', { name: /Apply Suggested Fix/i }));

    await waitFor(() => {
      expect(Number((screen.getByLabelText('Vigor level') as HTMLInputElement).value)).toBeGreaterThanOrEqual(45);
      expect(screen.getByRole('button', { name: /Undo/i })).toBeInTheDocument();
    });

    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('opens mobile hamburger drawer, switches modes on click, and auto-closes cleanly', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Uchigatana').length).toBeGreaterThan(0);
    });

    const menuButton = screen.getByRole('button', { name: /Open navigation menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    // Open mobile drawer
    fireEvent.click(menuButton);
    expect(screen.getByRole('navigation', { name: /Mobile navigation menu/i })).toBeInTheDocument();

    // Select Build Rater inside drawer -> switches mode, auto-closes drawer, and scrolls smoothly to top
    const drawer = screen.getByRole('navigation', { name: /Mobile navigation menu/i });
    const raterItem = Array.from(drawer.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Build Rater')
    )!;
    fireEvent.click(raterItem);

    expect(screen.queryByRole('navigation', { name: /Mobile navigation menu/i })).not.toBeInTheDocument();
    expect(screen.getByText(/Build Rater & Soft-Cap Optimizer/i)).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    // Switching mode from desktop tab also scrolls smoothly to top
    (window.scrollTo as ReturnType<typeof vi.fn>).mockClear();
    fireEvent.click(screen.getByRole('tab', { name: /Battle Advisor/i }));
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    // Re-open drawer and close via Escape key
    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    expect(screen.getByRole('navigation', { name: /Mobile navigation menu/i })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('navigation', { name: /Mobile navigation menu/i })).not.toBeInTheDocument();
  });

  it('renders world-switcher dropdown on desktop and inside mobile hamburger drawer', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText('Uchigatana').length).toBeGreaterThan(0);
    });

    // Desktop world switcher button
    const worldTrigger = screen.getByRole('button', {
      name: /Switch companion world \(Current: The Lands Between\)/i,
    });
    expect(worldTrigger).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(worldTrigger);
    expect(worldTrigger).toHaveAttribute('aria-expanded', 'true');

    const desktopMenu = screen.getByRole('menu', { name: /Companion worlds/i });
    const shellboundLink = Array.from(desktopMenu.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Shellbound')
    );
    expect(shellboundLink).toBeDefined();
    expect(shellboundLink).toHaveAttribute('href', 'https://jimadw.github.io/Shellbound/');
    expect(shellboundLink).toHaveAttribute('target', '_blank');
    expect(shellboundLink).toHaveAttribute('rel', 'noopener noreferrer');
    expect(desktopMenu).toHaveTextContent('Live');

    const guiltboundLink = Array.from(desktopMenu.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Guiltbound')
    );
    expect(guiltboundLink).toBeDefined();
    expect(guiltboundLink).toHaveAttribute('href', 'https://jimadw.github.io/Guiltbound/');
    expect(guiltboundLink).toHaveAttribute('target', '_blank');
    expect(guiltboundLink).toHaveAttribute('rel', 'noopener noreferrer');

    const soulboundLink = Array.from(desktopMenu.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Soulbound')
    );
    expect(soulboundLink).toBeDefined();
    expect(soulboundLink).toHaveAttribute('href', 'https://jimadw.github.io/Soulbound/');
    expect(soulboundLink).toHaveAttribute('target', '_blank');
    expect(soulboundLink).toHaveAttribute('rel', 'noopener noreferrer');

    // Closes on Escape
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('menu', { name: /Companion worlds/i })).not.toBeInTheDocument();

    // Re-open and close on outside mousedown
    fireEvent.click(worldTrigger);
    expect(screen.getByRole('menu', { name: /Companion worlds/i })).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('menu', { name: /Companion worlds/i })).not.toBeInTheDocument();

    // Mobile drawer includes the same world switcher options
    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const drawer = screen.getByRole('navigation', { name: /Mobile navigation menu/i });
    const mobileShellbound = Array.from(drawer.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Shellbound')
    );
    const mobileGuiltbound = Array.from(drawer.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Guiltbound')
    );
    const mobileSoulbound = Array.from(drawer.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('Soulbound')
    );
    expect(mobileShellbound).toHaveAttribute('href', 'https://jimadw.github.io/Shellbound/');
    expect(mobileShellbound).toHaveAttribute('target', '_blank');
    expect(mobileShellbound).toHaveAttribute('rel', 'noopener noreferrer');
    expect(mobileGuiltbound).toHaveAttribute('href', 'https://jimadw.github.io/Guiltbound/');
    expect(mobileGuiltbound).toHaveAttribute('target', '_blank');
    expect(mobileGuiltbound).toHaveAttribute('rel', 'noopener noreferrer');
    expect(mobileSoulbound).toHaveAttribute('href', 'https://jimadw.github.io/Soulbound/');
    expect(mobileSoulbound).toHaveAttribute('target', '_blank');
    expect(mobileSoulbound).toHaveAttribute('rel', 'noopener noreferrer');
    expect(drawer).toHaveTextContent('Blasphemous 1 & 2');
    expect(drawer).toHaveTextContent('Dark Souls Trilogy');
  });
});
