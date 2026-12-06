import java.io.File;
import java.io.IOException;
import java.util.Scanner;

public class Ben {
    public static void main(String[] args) throws IOException {
        Scanner in = new Scanner(new File("ben.dat"));

        int n = in.nextInt();   // number of hands
        in.nextLine();          // consume rest of line

        for (int t = 0; t < n; t++) {
            String line = in.nextLine().trim();
            // Handle any accidental empty lines (just in case)
            while (line.isEmpty()) {
                line = in.nextLine().trim();
            }

            String[] cards = line.split("\\s+");

            int nonAceTotal = 0;
            int aceCount = 0;

            // First pass: separate Aces and non-Aces
            for (String card : cards) {
                if (card.equals("A")) {
                    aceCount++;
                } else {
                    nonAceTotal += getCardValue(card);
                }
            }

            // Start with all Aces as 1
            int total = nonAceTotal + aceCount;

            // Upgrade some Aces from 1 to 11 (add +10 each) while it doesn't bust
            int remainingAcesToUpgrade = aceCount;
            while (remainingAcesToUpgrade > 0 && total + 10 <= 21) {
                total += 10;
                remainingAcesToUpgrade--;
            }

            // Now decide the output
            if (total > 21) {
                System.out.println("Bust");
            } else if (total == 21) {
                System.out.println("Blackjack");
            } else {
                System.out.println("Score: " + total);
            }
        }

        in.close();
    }

    /**
     * Returns the blackjack value of a non-Ace card.
     * Valid inputs are "2".."10", "J", "Q", "K".
     * Aces ("A") are handled separately.
     */
    private static int getCardValue(String card) {
        if (card.equals("J") || card.equals("Q") || card.equals("K")) {
            return 10;
        }
        // numeric card
        return Integer.parseInt(card);
    }
}
