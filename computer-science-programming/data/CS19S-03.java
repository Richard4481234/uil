//UIL State 2019 - Sample Solution
import java.io.File;
import java.util.Arrays;
import java.util.Scanner;

public class Brenda {
    public static void Pattern(int x)
    {
        for (int i = 0; i < x; i++) {
            for (int j = 0; j < x; j++) {
                System.out.print("X");;
            }
            System.out.println("");
        }
        System.out.println("--------------------");
    }
    public static void main(String[] args) throws Exception
    {
        Scanner input = new Scanner(new File("brenda_s.dat"));
        int values[] = new int[4];
        for (int i = 0; i < values.length; i++) {
            values[i] = input.nextInt();
        }
        Arrays.sort(values);
        for (int i = 0; i < values.length; i++) {
            Pattern(values[i]);
        }
    }
}
