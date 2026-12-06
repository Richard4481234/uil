import java.io.File;
import java.io.FileNotFoundException;
import java.util.Scanner;

public class Kiran {

    public static void main(String[] args) {

        File file = new File("kiran_judge.dat");

        try {
            Scanner scan = new Scanner(file);


            // Outer Loop: Teams
            while (scan.hasNext()) {
                String teamName = scan.next();

                if (!scan.hasNextInt()) break;
                int numPlayers = scan.nextInt();

                System.out.println("TEAM REPORT: " + teamName);
                System.out.println("------------------------------------------------");
                System.out.printf("%-15s %-6s %-6s %-8s%n", "Player", "K", "D", "Ratio");

                int totalTeamKills = 0;

                // Inner Loop: Players
                for (int i = 0; i < numPlayers; i++) {
                    String name = scan.next();
                    int kills = scan.nextInt();
                    int deaths = scan.nextInt();

                    // Logic: Calculate Ratio and handle divide by zero
                    double ratio;
                    if (deaths == 0) {
                        ratio = kills; // "Perfect Game" rule
                    } else {
                        ratio = (double) kills / deaths;
                    }

                    // Logic: Determine MVP status
                    String displayName = name;
                    if (ratio >= 2.0) {
                        displayName += " (MVP)";
                    }

                    totalTeamKills += kills;

                    // Formatted Output
                    System.out.printf("%-15s %-6d %-6d %-8.2f%n", displayName, kills, deaths, ratio);
                }

                System.out.println("------------------------------------------------");
                System.out.println("Total Team Kills: " + totalTeamKills);
                System.out.println();
            }
            scan.close();

        } catch (FileNotFoundException e) {
            System.out.println("File not found.");
        }
    }


}