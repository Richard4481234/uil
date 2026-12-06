/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.File;
import java.util.Scanner;

public class Guillermo {
    public static void main(String[] args) throws Throwable {
        Scanner kb = new Scanner(new File("guillermo.dat"));
        int N = kb.nextInt();

        while(N-->0) {
            int P = kb.nextInt(); kb.nextLine();

            int [] minutesInDay = new int[24 * 60];

            for(int times = 0; times < P; times++) {
                kb.nextLine();
                String timezone = kb.nextLine().trim().split(": ")[1].replace("\"", "").replace(",", "");
                String [] availability = kb.nextLine().trim().split(": ")[1].replaceAll("[\\[\\]\"()]", "").split(", ");
                kb.nextLine();


                char sign = timezone.charAt(0);
                int add = Integer.parseInt(timezone.split(":")[0].substring(1)) * 60 + Integer.parseInt(timezone.split(":")[1].substring(1));

                if(sign == '+')
                    add *= -1;

                for(int x = 0; x < availability.length; x+=2) {
                    int startMinute = Integer.parseInt(availability[x].split(":")[0]) * 60 + Integer.parseInt(availability[x].split(":")[1]);
                    int endMinute = Integer.parseInt(availability[x + 1].split(":")[0]) * 60 + Integer.parseInt(availability[x + 1].split(":")[1]);
                    startMinute += add;
                    endMinute += add;
                    startMinute %= 1440;
                    endMinute %= 1440;

                    for(int i = startMinute; i != endMinute; i++, i %= 1440) {
                        minutesInDay[i]++;
                    }
                }
            }
            int ansStart = -1;
            int ansEnd = -1;

            for(int x = 0; x < 1440; x++) {
                boolean available = true;
                for(int i = 0; i < 60; i++) {
                    if (minutesInDay[(x + i) % 1440] != P) {
                        available = false;
                        break;
                    }
                }
                if(available) {
                    ansStart = x;
                    ansEnd = (x + 60) % 1440;
                    break;
                }
            }
            if(ansStart == -1) {
                System.out.println("The fries are in the bag.");
            } else {
                System.out.printf("%02d:%02d-%02d:%02d%n", ansStart / 60, ansStart % 60, ansEnd / 60, ansEnd % 60);
            }
        }
    }
}
