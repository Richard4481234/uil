//Vlad - 2019 UIL A Packet - Solution
import java.io.*;
import java.util.*;

public class Vlad {
    public static void main(String[] args) throws IOException {
        Scanner scan = new Scanner(new File("vlad.dat"));
        List<String> names = new ArrayList<>();
        while (scan.hasNextLine()) {
            String line = scan.nextLine();
            int firstSpace = line.indexOf(" ");
            line = line.substring(firstSpace + 1);
            names.add(line);
        }

        Collections.sort(names);
        for (String name : names) {
            if (name.endsWith(".")) {
                name = name.substring(0, name.length() - 1);
            }

            int commaIdx = name.indexOf(",");
            String formatted = name.substring(commaIdx + 2) + " " + name.substring(0, commaIdx);
            System.out.println(formatted);
        }
    }
}
