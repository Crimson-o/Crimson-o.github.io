import java.awt.*;
import java.awt.event.*;
import java.util.*;
import javax.swing.*;

public class NeonSnake extends JPanel {
    static final int CELLS = 24, SIZE = 26;
    private final Deque<Point> snake = new ArrayDeque<>();
    private final Random random = new Random();
    private final javax.swing.Timer timer = new javax.swing.Timer(120, e -> step());
    private Point food, dir, next;
    private int score, best;
    private boolean over, paused;

    NeonSnake() {
        setPreferredSize(new Dimension(CELLS * SIZE, CELLS * SIZE));
        setFocusable(true);
        addKeyListener(new KeyAdapter() {
            @Override
            public void keyPressed(KeyEvent e) {
                switch (e.getKeyCode()) {
                    case KeyEvent.VK_UP -> turn(0, -1);
                    case KeyEvent.VK_DOWN -> turn(0, 1);
                    case KeyEvent.VK_LEFT -> turn(-1, 0);
                    case KeyEvent.VK_RIGHT -> turn(1, 0);
                    case KeyEvent.VK_SPACE -> paused = !paused;
                    case KeyEvent.VK_ENTER -> { if (over) reset(); }
                }
                repaint();
            }
        });
        reset();
    }

    private void turn(int x, int y) {
        if (x != -dir.x || y != -dir.y) next = new Point(x, y);
    }

    private void reset() {
        snake.clear();
        for (int i = 0; i < 3; i++) snake.addLast(new Point(8 - i, 12));
        dir = next = new Point(1, 0);
        score = 0;
        over = paused = false;
        placeFood();
        timer.setDelay(120);
        timer.start();
    }

    private void placeFood() {
        do food = new Point(random.nextInt(CELLS), random.nextInt(CELLS));
        while (snake.contains(food));
    }

    private void step() {
        if (paused) return;
        dir = next;
        Point head = new Point(snake.peekFirst().x + dir.x, snake.peekFirst().y + dir.y);
        boolean eats = head.equals(food);
        if (!eats) snake.removeLast();
        if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS || snake.contains(head)) {
            over = true;
            timer.stop();
        } else {
            snake.addFirst(head);
            if (eats) {
                score++;
                best = Math.max(best, score);
                timer.setDelay(Math.max(60, 120 - score * 3));
                placeFood();
            }
        }
        repaint();
    }

    private void glow(Graphics2D g, Point p, Color c) {
        g.setColor(new Color(c.getRed(), c.getGreen(), c.getBlue(), 60));
        g.fillOval(p.x * SIZE - 6, p.y * SIZE - 6, SIZE + 12, SIZE + 12);
        g.setColor(c);
        g.fillRoundRect(p.x * SIZE + 2, p.y * SIZE + 2, SIZE - 4, SIZE - 4, 12, 12);
    }

    @Override
    protected void paintComponent(Graphics graphics) {
        super.paintComponent(graphics);
        Graphics2D g = (Graphics2D) graphics.create();
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        g.setPaint(new GradientPaint(0, 0, new Color(30, 6, 18), getWidth(), getHeight(), new Color(14, 10, 40)));
        g.fillRect(0, 0, getWidth(), getHeight());
        glow(g, food, new Color(255, 210, 63));
        int i = 0;
        for (Point p : snake) glow(g, p, i++ == 0 ? Color.WHITE : new Color(255, 77, 109));
        g.setColor(Color.WHITE);
        g.setFont(new Font("SansSerif", Font.BOLD, 18));
        g.drawString("Score " + score + "   Best " + best, 14, 26);
        if (over || paused) {
            String message = over ? "Game over. Press Enter" : "Paused. Press Space";
            g.setFont(new Font("SansSerif", Font.BOLD, 30));
            g.drawString(message, (getWidth() - g.getFontMetrics().stringWidth(message)) / 2, getHeight() / 2);
        }
        g.dispose();
    }

    public static void main(String[] args) {
        SwingUtilities.invokeLater(() -> {
            JFrame frame = new JFrame("Neon Snake");
            frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
            NeonSnake game = new NeonSnake();
            frame.add(game);
            frame.pack();
            frame.setResizable(false);
            frame.setLocationRelativeTo(null);
            frame.setVisible(true);
            game.requestFocusInWindow();
        });
    }
}
