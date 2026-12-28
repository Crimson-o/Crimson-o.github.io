import java.awt.*;
import java.awt.event.*;
import java.util.*;
import javax.swing.*;

public class Game2048 extends JPanel {
    private int[][] board;
    private int score;
    private final Random random = new Random();

    Game2048() {
        setPreferredSize(new Dimension(440, 520));
        setFocusable(true);
        addKeyListener(new KeyAdapter() {
            @Override
            public void keyPressed(KeyEvent e) {
                switch (e.getKeyCode()) {
                    case KeyEvent.VK_LEFT -> play(0);
                    case KeyEvent.VK_UP -> play(1);
                    case KeyEvent.VK_RIGHT -> play(2);
                    case KeyEvent.VK_DOWN -> play(3);
                    case KeyEvent.VK_R -> reset();
                }
                repaint();
            }
        });
        reset();
    }

    private void reset() {
        board = new int[4][4];
        score = 0;
        spawn();
        spawn();
    }

    // Position j of line i, counted from the side the tiles slide towards.
    private int[] cell(int dir, int i, int j) {
        return switch (dir) {
            case 0 -> new int[] {i, j};
            case 1 -> new int[] {j, i};
            case 2 -> new int[] {i, 3 - j};
            default -> new int[] {3 - j, i};
        };
    }

    private boolean slide(int dir, boolean apply) {
        boolean changed = false;
        for (int i = 0; i < 4; i++) {
            int[] out = new int[4];
            int at = 0, last = 0;
            for (int j = 0; j < 4; j++) {
                int[] c = cell(dir, i, j);
                int v = board[c[0]][c[1]];
                if (v == 0) continue;
                if (v == last) {
                    out[at - 1] *= 2;
                    if (apply) score += out[at - 1];
                    last = 0;
                } else {
                    out[at++] = v;
                    last = v;
                }
            }
            for (int j = 0; j < 4; j++) {
                int[] c = cell(dir, i, j);
                if (board[c[0]][c[1]] != out[j]) changed = true;
                if (apply) board[c[0]][c[1]] = out[j];
            }
        }
        return changed;
    }

    private void play(int dir) {
        if (slide(dir, true)) spawn();
    }

    private void spawn() {
        var free = new ArrayList<int[]>();
        for (int r = 0; r < 4; r++)
            for (int c = 0; c < 4; c++)
                if (board[r][c] == 0) free.add(new int[] {r, c});
        if (free.isEmpty()) return;
        int[] p = free.get(random.nextInt(free.size()));
        board[p[0]][p[1]] = random.nextInt(10) == 0 ? 4 : 2;
    }

    private boolean stuck() {
        for (int d = 0; d < 4; d++)
            if (slide(d, false)) return false;
        return true;
    }

    @Override
    protected void paintComponent(Graphics graphics) {
        super.paintComponent(graphics);
        Graphics2D g = (Graphics2D) graphics;
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setPaint(new GradientPaint(0, 0, new Color(40, 8, 20), 440, 520, new Color(20, 12, 50)));
        g.fillRect(0, 0, getWidth(), getHeight());
        label(g, "2048   Score " + score, 220, 48, 28);
        for (int r = 0; r < 4; r++) {
            for (int c = 0; c < 4; c++) {
                int v = board[r][c], x = 20 + c * 102, y = 80 + r * 102;
                float hue = (0.95f + Integer.numberOfTrailingZeros(v) * 0.045f) % 1f;
                g.setColor(v == 0 ? new Color(255, 255, 255, 20) : Color.getHSBColor(hue, 0.8f, 0.65f));
                g.fillRoundRect(x, y, 94, 94, 20, 20);
                if (v != 0) label(g, String.valueOf(v), x + 47, y + 58, 30);
            }
        }
        label(g, stuck() ? "Game over. Press R" : "Arrow keys to move, R to restart", 220, 506, 15);
    }

    private void label(Graphics2D g, String s, int centre, int y, int size) {
        g.setColor(Color.WHITE);
        g.setFont(new Font("SansSerif", Font.BOLD, size));
        g.drawString(s, centre - g.getFontMetrics().stringWidth(s) / 2, y);
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("2048");
            Game2048 game = new Game2048();
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            frame.add(game);
            frame.pack();
            frame.setResizable(false);
            frame.setLocationRelativeTo(null);
            frame.setVisible(true);
            game.requestFocusInWindow();
        });
    }
}
