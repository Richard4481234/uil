/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import static java.lang.System.out;

public class Aspen {
    public static void main(String[] args) {
        String statement = "2025 UIL State Championships!";
        for (int i = 0; i <= statement.length(); i++) {
            out.println(statement.substring(statement.length() - i)+statement.substring(0, statement.length() - i));
        }

    }
}
